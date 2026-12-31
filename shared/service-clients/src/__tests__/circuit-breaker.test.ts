/**
 * Circuit Breaker Unit Tests
 *
 * Tests for circuit breaker pattern implementation.
 */

import { CircuitBreaker, CircuitBreakerError, StateChangeEvent } from '../common/circuit-breaker';
import { CircuitState, CircuitBreakerConfig } from '../common/types';

describe('CircuitBreaker', () => {
  let circuitBreaker: CircuitBreaker;

  const SERVICE = 'test-service';
  const defaultConfig: CircuitBreakerConfig = {
    failureThreshold: 5,
    failureWindow: 60000, // 60 seconds
    resetTimeout: 30000, // 30 seconds
    halfOpenRequests: 3,
  };
  // The breaker closes again after ceil(halfOpenRequests / 2) successful probes.
  const successesToClose = Math.ceil(defaultConfig.halfOpenRequests / 2);

  const failureCount = () => circuitBreaker.getStats().failures;
  const openCircuit = () => {
    for (let i = 0; i < defaultConfig.failureThreshold; i++) {
      circuitBreaker.recordFailure();
    }
  };
  const moveToHalfOpen = () => {
    openCircuit();
    jest.advanceTimersByTime(defaultConfig.resetTimeout + 1000);
    circuitBreaker.canExecute(); // reading the state applies the timeout
  };

  beforeEach(() => {
    jest.useFakeTimers();
    circuitBreaker = new CircuitBreaker(SERVICE, defaultConfig);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Initial state', () => {
    it('should start in CLOSED state', () => {
      expect(circuitBreaker.getState()).toBe(CircuitState.CLOSED);
    });

    it('should allow requests initially', () => {
      expect(circuitBreaker.canExecute()).toBe(true);
    });

    it('should have zero failure count initially', () => {
      expect(failureCount()).toBe(0);
    });

    it('should report its name', () => {
      expect(circuitBreaker.getName()).toBe(SERVICE);
    });
  });

  describe('Failure tracking', () => {
    it('should track failures', () => {
      circuitBreaker.recordFailure();

      expect(failureCount()).toBe(1);
    });

    it('should increment failure count on each failure', () => {
      circuitBreaker.recordFailure();
      circuitBreaker.recordFailure();
      circuitBreaker.recordFailure();

      expect(failureCount()).toBe(3);
    });

    it('should keep failures inside the window when a call succeeds (sliding window)', () => {
      circuitBreaker.recordFailure();
      circuitBreaker.recordFailure();
      circuitBreaker.recordSuccess();

      expect(failureCount()).toBe(2);
      expect(circuitBreaker.getStats().consecutiveSuccesses).toBe(1);
    });

    it('should expire old failures outside the window', () => {
      circuitBreaker.recordFailure();
      circuitBreaker.recordFailure();

      // Advance time past the failure window
      jest.advanceTimersByTime(defaultConfig.failureWindow + 1000);

      // Record another failure to trigger cleanup
      circuitBreaker.recordFailure();

      // Old failures should be expired, only new one counted
      expect(failureCount()).toBe(1);
    });

    it('should clear failures on manual reset', () => {
      openCircuit();

      circuitBreaker.reset();

      expect(circuitBreaker.getState()).toBe(CircuitState.CLOSED);
      expect(failureCount()).toBe(0);
    });
  });

  describe('State transitions', () => {
    describe('CLOSED -> OPEN', () => {
      it('should stay closed below the failure threshold', () => {
        for (let i = 0; i < defaultConfig.failureThreshold - 1; i++) {
          circuitBreaker.recordFailure();
        }

        expect(circuitBreaker.getState()).toBe(CircuitState.CLOSED);
      });

      it('should open circuit after reaching failure threshold', () => {
        openCircuit();

        expect(circuitBreaker.getState()).toBe(CircuitState.OPEN);
      });

      it('should block requests when OPEN', () => {
        openCircuit();

        expect(circuitBreaker.canExecute()).toBe(false);
      });
    });

    describe('OPEN -> HALF_OPEN', () => {
      it('should stay OPEN until the reset timeout has passed', () => {
        openCircuit();

        jest.advanceTimersByTime(defaultConfig.resetTimeout - 1000);

        expect(circuitBreaker.getState()).toBe(CircuitState.OPEN);
      });

      it('should transition to HALF_OPEN after reset timeout', () => {
        openCircuit();
        expect(circuitBreaker.getState()).toBe(CircuitState.OPEN);

        jest.advanceTimersByTime(defaultConfig.resetTimeout + 1000);

        expect(circuitBreaker.canExecute()).toBe(true);
        expect(circuitBreaker.getState()).toBe(CircuitState.HALF_OPEN);
      });

      it('should allow limited requests in HALF_OPEN state', async () => {
        moveToHalfOpen();

        // Probes that never settle, so the breaker stays HALF_OPEN while we count.
        const probe = jest.fn(() => new Promise<string>(() => {}));
        const rejections: unknown[] = [];
        for (let i = 0; i < defaultConfig.halfOpenRequests + 2; i++) {
          circuitBreaker.execute(probe).catch((e) => rejections.push(e));
        }
        await Promise.resolve();
        await Promise.resolve();

        expect(probe).toHaveBeenCalledTimes(defaultConfig.halfOpenRequests);
        expect(rejections).toHaveLength(2);
        expect(rejections[0]).toBeInstanceOf(CircuitBreakerError);
        expect((rejections[0] as CircuitBreakerError).circuitState).toBe(CircuitState.HALF_OPEN);
      });
    });

    describe('HALF_OPEN -> CLOSED', () => {
      it('should close circuit after enough successful requests in HALF_OPEN', () => {
        moveToHalfOpen();

        for (let i = 0; i < successesToClose - 1; i++) {
          circuitBreaker.recordSuccess();
        }
        expect(circuitBreaker.getState()).toBe(CircuitState.HALF_OPEN);

        circuitBreaker.recordSuccess();
        expect(circuitBreaker.getState()).toBe(CircuitState.CLOSED);
      });

      it('should reset failure count when closing', () => {
        moveToHalfOpen();
        for (let i = 0; i < successesToClose; i++) {
          circuitBreaker.recordSuccess();
        }

        expect(failureCount()).toBe(0);
      });
    });

    describe('HALF_OPEN -> OPEN', () => {
      it('should re-open circuit on failure in HALF_OPEN', () => {
        moveToHalfOpen();

        circuitBreaker.recordFailure();

        expect(circuitBreaker.getState()).toBe(CircuitState.OPEN);
      });

      it('should reset the timeout when re-opening', () => {
        moveToHalfOpen();

        // Record failure to re-open
        circuitBreaker.recordFailure();

        // Should need to wait full reset timeout again
        jest.advanceTimersByTime(defaultConfig.resetTimeout - 1000);
        expect(circuitBreaker.getState()).toBe(CircuitState.OPEN);

        jest.advanceTimersByTime(2000);
        expect(circuitBreaker.getState()).toBe(CircuitState.HALF_OPEN);
      });
    });
  });

  describe('execute', () => {
    it('should execute action when circuit is CLOSED', async () => {
      const action = jest.fn().mockResolvedValue('success');

      const result = await circuitBreaker.execute(action);

      expect(action).toHaveBeenCalled();
      expect(result).toBe('success');
    });

    it('should record success on successful execution', async () => {
      const action = jest.fn().mockResolvedValue('success');

      await circuitBreaker.execute(action);

      expect(failureCount()).toBe(0);
      expect(circuitBreaker.getStats().successes).toBe(1);
    });

    it('should record failure on failed execution', async () => {
      const action = jest.fn().mockRejectedValue(new Error('failed'));

      await expect(circuitBreaker.execute(action)).rejects.toThrow('failed');

      expect(failureCount()).toBe(1);
    });

    it('should throw CircuitBreakerError when circuit is OPEN', async () => {
      openCircuit();

      const action = jest.fn();

      const error = (await circuitBreaker.execute(action).catch((e) => e)) as CircuitBreakerError;
      expect(error).toBeInstanceOf(CircuitBreakerError);
      expect(error.message).toBe(`Circuit breaker for ${SERVICE} is open`);
      expect(error.circuitName).toBe(SERVICE);
      expect(error.circuitState).toBe(CircuitState.OPEN);
      expect(action).not.toHaveBeenCalled();
    });

    it('should use fallback when circuit is OPEN', async () => {
      const fallback = jest.fn().mockResolvedValue('fallback');
      openCircuit();

      const action = jest.fn();

      const result = await circuitBreaker.execute(action, fallback);

      expect(action).not.toHaveBeenCalled();
      expect(fallback).toHaveBeenCalled();
      expect(result).toBe('fallback');
    });
  });

  describe('Events', () => {
    let changes: StateChangeEvent[];

    beforeEach(() => {
      changes = [];
      circuitBreaker.on('stateChange', (event: StateChangeEvent) => changes.push(event));
    });

    it('should emit event when circuit opens', () => {
      openCircuit();

      expect(changes).toHaveLength(1);
      expect(changes[0]).toMatchObject({
        circuitName: SERVICE,
        previousState: CircuitState.CLOSED,
        newState: CircuitState.OPEN,
        failureCount: defaultConfig.failureThreshold,
      });
    });

    it('should emit event when transitioning to half-open', () => {
      moveToHalfOpen();

      expect(changes[changes.length - 1]).toMatchObject({
        circuitName: SERVICE,
        previousState: CircuitState.OPEN,
        newState: CircuitState.HALF_OPEN,
      });
    });

    it('should emit event when circuit closes', () => {
      moveToHalfOpen();
      for (let i = 0; i < successesToClose; i++) {
        circuitBreaker.recordSuccess();
      }

      expect(changes.map((c) => c.newState)).toEqual([
        CircuitState.OPEN,
        CircuitState.HALF_OPEN,
        CircuitState.CLOSED,
      ]);
    });

    it('should emit a rejected event when a call is refused', async () => {
      const onRejected = jest.fn();
      circuitBreaker.on('rejected', onRejected);
      openCircuit();

      await expect(circuitBreaker.execute(jest.fn())).rejects.toBeInstanceOf(CircuitBreakerError);

      expect(onRejected).toHaveBeenCalledWith(
        expect.objectContaining({ circuitName: SERVICE, state: CircuitState.OPEN })
      );
    });
  });

  describe('Statistics', () => {
    it('should track total requests', async () => {
      const action = jest.fn().mockResolvedValue('success');

      await circuitBreaker.execute(action);
      await circuitBreaker.execute(action);
      await circuitBreaker.execute(action);

      expect(circuitBreaker.getStats().totalRequests).toBe(3);
    });

    it('should track successful and failed requests', async () => {
      const successAction = jest.fn().mockResolvedValue('success');
      const failAction = jest.fn().mockRejectedValue(new Error('fail'));

      await circuitBreaker.execute(successAction);
      await circuitBreaker.execute(successAction);
      await expect(circuitBreaker.execute(failAction)).rejects.toThrow();

      const stats = circuitBreaker.getStats();

      expect(stats.successes).toBe(2);
      expect(stats.failures).toBe(1);
      expect(stats.totalRequests).toBe(3);
      expect(stats.successRate).toBeCloseTo(2 / 3);
    });

    it('should record when the circuit opened', () => {
      expect(circuitBreaker.getStats().openedAt).toBeNull();

      openCircuit();

      expect(circuitBreaker.getStats().openedAt).toBeInstanceOf(Date);
    });
  });

  describe('Edge cases', () => {
    it('should handle rapid successive failures', () => {
      for (let i = 0; i < 100; i++) {
        circuitBreaker.recordFailure();
      }

      expect(circuitBreaker.getState()).toBe(CircuitState.OPEN);
    });

    it('should stay closed when failures stay below the threshold', async () => {
      const success = jest.fn().mockResolvedValue('ok');
      const fail = jest.fn().mockRejectedValue(new Error('fail'));

      // Alternate success and failure
      await circuitBreaker.execute(success);
      await expect(circuitBreaker.execute(fail)).rejects.toThrow();
      await circuitBreaker.execute(success);
      await expect(circuitBreaker.execute(fail)).rejects.toThrow();

      expect(circuitBreaker.getState()).toBe(CircuitState.CLOSED);
    });

    it('should handle concurrent requests', async () => {
      const slowAction = jest.fn().mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve('ok'), 100))
      );

      // Start multiple concurrent requests
      const promises = Array.from({ length: 10 }, () =>
        circuitBreaker.execute(slowAction)
      );

      jest.advanceTimersByTime(100);

      const results = await Promise.all(promises);

      expect(results).toHaveLength(10);
      expect(slowAction).toHaveBeenCalledTimes(10);
    });
  });

  describe('Configuration validation', () => {
    it('should reject invalid failure threshold', () => {
      expect(() => {
        new CircuitBreaker(SERVICE, { ...defaultConfig, failureThreshold: 0 });
      }).toThrow();
    });

    it('should reject invalid reset timeout', () => {
      expect(() => {
        new CircuitBreaker(SERVICE, { ...defaultConfig, resetTimeout: -1 });
      }).toThrow();
    });

    it('should reject settings that are not numbers', () => {
      for (const key of ['failureThreshold', 'failureWindow', 'resetTimeout', 'halfOpenRequests'] as const) {
        expect(() => new CircuitBreaker(SERVICE, { ...defaultConfig, [key]: NaN })).toThrow(key);
        expect(() => new CircuitBreaker(SERVICE, { ...defaultConfig, [key]: undefined as unknown as number })).toThrow(key);
      }
    });

    it('should name the circuit and the setting in the error', () => {
      expect(() => new CircuitBreaker(SERVICE, { ...defaultConfig, failureThreshold: 0 })).toThrow(
        /test-service.*failureThreshold/
      );
    });

    it('should reject invalid half open requests', () => {
      expect(() => {
        new CircuitBreaker(SERVICE, { ...defaultConfig, halfOpenRequests: 0 });
      }).toThrow();
    });
  });
});
