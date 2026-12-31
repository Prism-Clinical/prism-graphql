/**
 * Retry Unit Tests
 *
 * Tests for exponential backoff retry logic with jitter (common/retry.ts).
 */

import {
  retry,
  retryWithAbort,
  createRetryWrapper,
  calculateDelay,
  isRetryableError,
  AbortError,
} from '../common/retry';
import { HttpError } from '../common/http-client';
import { RetryConfig } from '../common/types';

describe('retry', () => {
  const config: RetryConfig = {
    maxRetries: 3,
    initialDelay: 100,
    maxDelay: 5000,
    backoffMultiplier: 2,
    jitter: false,
  };

  const retryable = () => new HttpError('HTTP 503: Service Unavailable', 503);

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  /** Runs a retrying call to completion under fake timers. */
  async function settle<T>(promise: Promise<T>): Promise<T> {
    const guarded = promise.then(
      (value) => ({ ok: true as const, value }),
      (error) => ({ ok: false as const, error })
    );
    await jest.runAllTimersAsync();
    const outcome = await guarded;
    if (outcome.ok) return outcome.value;
    throw outcome.error;
  }

  describe('retry()', () => {
    it('should execute action successfully on first try', async () => {
      const action = jest.fn().mockResolvedValue('success');

      const result = await settle(retry(action, config));

      expect(result).toBe('success');
      expect(action).toHaveBeenCalledTimes(1);
    });

    it('should retry on retryable error', async () => {
      const action = jest
        .fn()
        .mockRejectedValueOnce(retryable())
        .mockResolvedValue('success');

      const result = await settle(retry(action, config));

      expect(result).toBe('success');
      expect(action).toHaveBeenCalledTimes(2);
    });

    it('should retry up to max retries and then throw the last error', async () => {
      const error = retryable();
      const action = jest.fn().mockRejectedValue(error);

      await expect(settle(retry(action, config))).rejects.toBe(error);

      expect(action).toHaveBeenCalledTimes(config.maxRetries + 1);
    });

    it('should not retry on non-retryable error', async () => {
      const action = jest.fn().mockRejectedValue(new Error('validation failed'));

      await expect(settle(retry(action, config))).rejects.toThrow('validation failed');

      expect(action).toHaveBeenCalledTimes(1);
    });

    it('should not retry on 4xx status codes', async () => {
      const action = jest.fn().mockRejectedValue(new HttpError('HTTP 400: Bad Request', 400));

      await expect(settle(retry(action, config))).rejects.toThrow('HTTP 400');

      expect(action).toHaveBeenCalledTimes(1);
    });

    it('should wait the backoff delay between attempts', async () => {
      const action = jest
        .fn()
        .mockRejectedValueOnce(retryable())
        .mockResolvedValue('success');

      const promise = retry(action, config);
      await jest.advanceTimersByTimeAsync(config.initialDelay - 1);
      expect(action).toHaveBeenCalledTimes(1);

      await jest.advanceTimersByTimeAsync(1);
      expect(action).toHaveBeenCalledTimes(2);
      await expect(promise).resolves.toBe('success');
    });
  });

  describe('Configuration validation', () => {
    it('should fail with a clear error, without calling the action, when a setting is not a valid number', async () => {
      for (const bad of [{ maxRetries: NaN }, { maxRetries: -1 }, { maxRetries: 1.5 }, { initialDelay: NaN }, { maxDelay: -5 }, { backoffMultiplier: 0 }]) {
        const action = jest.fn().mockResolvedValue('success');
        const key = Object.keys(bad)[0];

        const error = (await retry(action, { ...config, ...bad }).catch((e) => e)) as Error;

        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain(key);
        expect(action).not.toHaveBeenCalled();
      }
    });

    it('should accept zero retries', async () => {
      const action = jest.fn().mockRejectedValue(retryable());

      await expect(settle(retry(action, { ...config, maxRetries: 0 }))).rejects.toThrow('HTTP 503');
      expect(action).toHaveBeenCalledTimes(1);
    });
  });

  describe('Exponential backoff', () => {
    it('should increase delay exponentially', () => {
      expect([0, 1, 2, 3].map((attempt) => calculateDelay(attempt, config))).toEqual([
        100, 200, 400, 800,
      ]);
    });

    it('should cap delay at maxDelay', () => {
      expect(calculateDelay(10, config)).toBe(config.maxDelay);
    });
  });

  describe('Jitter', () => {
    const jittered: RetryConfig = { ...config, jitter: true };

    it('should apply jitter of at most 25% either way', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0);
      expect(calculateDelay(0, jittered)).toBe(75);

      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      expect(calculateDelay(0, jittered)).toBe(100);

      jest.spyOn(Math, 'random').mockReturnValue(0.999999);
      expect(calculateDelay(0, jittered)).toBeLessThanOrEqual(125);
      expect(calculateDelay(0, jittered)).toBeGreaterThan(120);
    });

    it('should prevent thundering herd with jitter', () => {
      const delays = new Set(Array.from({ length: 50 }, () => calculateDelay(3, jittered)));

      expect(delays.size).toBeGreaterThan(1);
      for (const delay of delays) {
        expect(delay).toBeGreaterThanOrEqual(600);
        expect(delay).toBeLessThanOrEqual(1000);
      }
    });
  });

  describe('Retryable errors', () => {
    it('should identify retryable status codes', () => {
      for (const status of [429, 500, 502, 503, 504]) {
        expect(isRetryableError(new HttpError(`HTTP ${status}`, status))).toBe(true);
      }
    });

    it('should identify non-retryable status codes', () => {
      for (const status of [400, 401, 403, 404, 422]) {
        expect(isRetryableError(new HttpError(`HTTP ${status}`, status))).toBe(false);
      }
    });

    it('should identify retryable network errors', () => {
      for (const code of ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND']) {
        expect(isRetryableError(new Error(`connect ${code} 10.0.0.1:8101`))).toBe(true);
      }
      expect(isRetryableError(new Error('socket hang up'))).toBe(true);
    });

    it('should not retry generic errors', () => {
      expect(isRetryableError(new Error('Something went wrong'))).toBe(false);
      expect(isRetryableError('a string')).toBe(false);
      expect(isRetryableError(null)).toBe(false);
    });
  });

  describe('Abort handling', () => {
    it('should abort retries when signal is aborted', async () => {
      const controller = new AbortController();
      const action = jest.fn().mockRejectedValue(retryable());

      const promise = retryWithAbort(action, controller.signal, config);
      const outcome = promise.catch((e) => e);
      await jest.advanceTimersByTimeAsync(10); // first attempt failed, now waiting to retry
      controller.abort();

      expect(await outcome).toBeInstanceOf(AbortError);
      expect(action).toHaveBeenCalledTimes(1);
    });

    it('should not start if already aborted', async () => {
      const controller = new AbortController();
      controller.abort();
      const action = jest.fn().mockResolvedValue('success');

      await expect(retryWithAbort(action, controller.signal, config)).rejects.toBeInstanceOf(
        AbortError
      );
      expect(action).not.toHaveBeenCalled();
    });
  });

  describe('Custom retry conditions', () => {
    it('should support custom shouldRetry function', async () => {
      const action = jest
        .fn()
        .mockRejectedValueOnce(new Error('CUSTOM_RETRYABLE'))
        .mockResolvedValue('success');
      const shouldRetry = jest.fn((error: unknown) => (error as Error).message === 'CUSTOM_RETRYABLE');

      const result = await settle(retry(action, config, shouldRetry));

      expect(result).toBe('success');
      expect(shouldRetry).toHaveBeenCalledTimes(1);
      expect(action).toHaveBeenCalledTimes(2);
    });

    it('should apply partial config through createRetryWrapper', async () => {
      const withOneRetry = createRetryWrapper({ maxRetries: 1, initialDelay: 10, jitter: false });
      const action = jest.fn().mockRejectedValue(retryable());

      await expect(settle(withOneRetry(action))).rejects.toThrow('HTTP 503');

      expect(action).toHaveBeenCalledTimes(2);
    });
  });
});
