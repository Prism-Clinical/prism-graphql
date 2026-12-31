/**
 * ML client configuration from the environment (ml-clients/config.ts).
 */

import { createMLConfigFromEnv, getDefaultMLConfig } from '../ml-clients/config';
import { DEFAULT_RETRY_CONFIG, DEFAULT_CIRCUIT_BREAKER_CONFIG, DEFAULT_TIMEOUT } from '../common/types';

describe('createMLConfigFromEnv', () => {
  const VARS = ['ML_SERVICE_TIMEOUT', 'ML_SERVICE_MAX_RETRIES', 'ML_CIRCUIT_FAILURE_THRESHOLD'] as const;
  const saved: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const name of VARS) {
      saved[name] = process.env[name];
      delete process.env[name];
    }
  });

  afterEach(() => {
    for (const name of VARS) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
  });

  it('should use the defaults when nothing is set', () => {
    const config = createMLConfigFromEnv();

    expect(config.timeout).toBe(DEFAULT_TIMEOUT);
    expect(config.retry).toEqual(DEFAULT_RETRY_CONFIG);
    expect(config.circuitBreaker).toEqual(DEFAULT_CIRCUIT_BREAKER_CONFIG);
  });

  it('should apply valid numbers', () => {
    process.env.ML_SERVICE_TIMEOUT = '5000';
    process.env.ML_SERVICE_MAX_RETRIES = '0';
    process.env.ML_CIRCUIT_FAILURE_THRESHOLD = '7';

    const config = createMLConfigFromEnv();

    expect(config.timeout).toBe(5000);
    expect(config.retry.maxRetries).toBe(0);
    expect(config.circuitBreaker.failureThreshold).toBe(7);
  });

  it.each([
    ['ML_SERVICE_TIMEOUT', 'soon'],
    ['ML_SERVICE_TIMEOUT', '0'],
    ['ML_SERVICE_MAX_RETRIES', 'abc'],
    ['ML_SERVICE_MAX_RETRIES', '-1'],
    ['ML_SERVICE_MAX_RETRIES', '3 times'],
    ['ML_CIRCUIT_FAILURE_THRESHOLD', 'five'],
    ['ML_CIRCUIT_FAILURE_THRESHOLD', '0'],
    ['ML_CIRCUIT_FAILURE_THRESHOLD', '2.5'],
  ])('should refuse %s=%s and name the variable', (name, value) => {
    process.env[name] = value;

    expect(() => createMLConfigFromEnv()).toThrow(name);
  });

  it('should not change the shared defaults', () => {
    process.env.ML_SERVICE_MAX_RETRIES = '9';
    process.env.ML_CIRCUIT_FAILURE_THRESHOLD = '9';

    createMLConfigFromEnv();

    expect(DEFAULT_RETRY_CONFIG.maxRetries).toBe(3);
    expect(DEFAULT_CIRCUIT_BREAKER_CONFIG.failureThreshold).toBe(5);
    expect(getDefaultMLConfig().retry.maxRetries).toBe(3);
  });
});
