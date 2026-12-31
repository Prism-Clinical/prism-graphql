/**
 * Audio Intelligence Client Unit Tests
 *
 * Tests for the Audio Intelligence ML service client. The client talks through Node's http
 * module, so these tests run it against a small local HTTP server instead of mocking fetch.
 */

import * as http from 'http';
import { AddressInfo } from 'net';
import { AudioIntelligenceClient } from '../audio-intelligence/client';
import { HttpError } from '../common/http-client';
import { CircuitState, RetryConfig, CircuitBreakerConfig } from '../common/types';

interface SeenRequest {
  method: string;
  url: string;
  headers: http.IncomingHttpHeaders;
  body: any;
}

type Handler = (req: SeenRequest, res: http.ServerResponse) => void;

const json = (res: http.ServerResponse, status: number, payload: unknown) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
};

/** Wire format of the service: snake_case. */
const extractionPayload = {
  symptoms: [
    { text: 'chest pain', type: 'SYMPTOM', snomed_code: '29857009', confidence: 0.95, start_offset: 10, end_offset: 20 },
  ],
  medications: [{ text: 'aspirin', type: 'MEDICATION', confidence: 0.92 }],
  vitals: [{ text: 'blood pressure 140/90', type: 'VITAL', confidence: 0.98 }],
  red_flags: [
    {
      severity: 'CRITICAL',
      description: 'Chest pain requires immediate evaluation',
      source_text: 'chest pain',
      recommended_action: 'Immediate evaluation',
    },
  ],
  pattern_matches: [],
  nlu_tier: 'AUTO',
  processing_time_seconds: 1.2,
  estimated_cost_usd: 0.01,
  has_red_flags: true,
  disclaimer: 'Not a diagnosis',
};

const emptyPayload = {
  symptoms: [],
  medications: [],
  vitals: [],
  red_flags: [],
  pattern_matches: [],
  has_red_flags: false,
};

describe('AudioIntelligenceClient', () => {
  let server: http.Server;
  let baseUrl: string;
  let handler: Handler;
  let seen: SeenRequest[];
  let client: AudioIntelligenceClient;

  const fastRetry: RetryConfig = {
    maxRetries: 2,
    initialDelay: 1,
    maxDelay: 5,
    backoffMultiplier: 1,
    jitter: false,
  };
  const breaker: CircuitBreakerConfig = {
    failureThreshold: 3,
    failureWindow: 60000,
    resetTimeout: 60000,
    halfOpenRequests: 2,
  };

  const makeClient = (overrides: Record<string, unknown> = {}) =>
    new AudioIntelligenceClient({
      baseUrl,
      timeout: 2000,
      retry: fastRetry,
      circuitBreaker: breaker,
      ...overrides,
    });

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      let raw = '';
      req.on('data', (chunk) => (raw += chunk));
      req.on('end', () => {
        const request: SeenRequest = {
          method: req.method ?? '',
          url: req.url ?? '',
          headers: req.headers,
          body: raw ? JSON.parse(raw) : undefined,
        };
        seen.push(request);
        handler(request, res);
      });
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    seen = [];
    handler = (_req, res) => json(res, 200, extractionPayload);
    client = makeClient();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('extract', () => {
    it('should extract entities from transcript text', async () => {
      const result = await client.extract({
        transcriptText: 'Patient reports chest pain, takes aspirin.',
        transcriptId: 'tr-1',
        encounterId: 'enc-1',
      });

      expect(seen).toHaveLength(1);
      expect(seen[0].method).toBe('POST');
      expect(seen[0].url).toBe('/api/v1/extract');
      expect(seen[0].body).toMatchObject({
        transcript_text: 'Patient reports chest pain, takes aspirin.',
        transcript_id: 'tr-1',
        encounter_id: 'enc-1',
      });

      expect(result.symptoms).toEqual([
        expect.objectContaining({
          text: 'chest pain',
          type: 'SYMPTOM',
          snomedCode: '29857009',
          confidence: 0.95,
          startOffset: 10,
          endOffset: 20,
        }),
      ]);
      expect(result.medications[0]).toMatchObject({ text: 'aspirin', type: 'MEDICATION' });
      expect(result.vitals[0]).toMatchObject({ text: 'blood pressure 140/90', type: 'VITAL' });
      expect(result.processingTimeSeconds).toBe(1.2);
    });

    it('should include red flags in response', async () => {
      const result = await client.extract({ transcriptText: 'chest pain' });

      expect(result.hasRedFlags).toBe(true);
      expect(result.redFlags).toEqual([
        expect.objectContaining({
          severity: 'CRITICAL',
          description: 'Chest pain requires immediate evaluation',
          sourceText: 'chest pain',
          recommendedAction: 'Immediate evaluation',
        }),
      ]);
    });

    it('should include a service token in request headers when a secret is configured', async () => {
      client = makeClient({ serviceAuthSecret: 'test-secret' });

      await client.extract({ transcriptText: 'Test' });

      const auth = seen[0].headers.authorization ?? '';
      expect(auth).toMatch(/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/);
      const payload = JSON.parse(Buffer.from(auth.split('.')[1], 'base64url').toString());
      expect(payload.iss).toBe('audio-intelligence');
      expect(payload.exp).toBeGreaterThan(payload.iat);
    });

    it('should not send an Authorization header without a secret', async () => {
      await client.extract({ transcriptText: 'Test' });

      expect(seen[0].headers.authorization).toBeUndefined();
    });

    it('should include request ID in headers', async () => {
      await client.extract({ transcriptText: 'Test' }, { requestId: 'req-123' });

      expect(seen[0].headers['x-request-id']).toBe('req-123');
    });

    it('should generate a request ID when none is given', async () => {
      await client.extract({ transcriptText: 'Test' });

      expect(seen[0].headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
    });

    it('should handle empty extraction response', async () => {
      handler = (_req, res) => json(res, 200, emptyPayload);

      const result = await client.extract({ transcriptText: 'Nothing clinical here.' });

      expect(result.symptoms).toEqual([]);
      expect(result.medications).toEqual([]);
      expect(result.vitals).toEqual([]);
      expect(result.redFlags).toEqual([]);
      expect(result.hasRedFlags).toBe(false);
    });

    it('should throw the service error when fallback is disabled', async () => {
      client.setFallbackEnabled(false);
      handler = (_req, res) => json(res, 400, { error: 'Invalid transcript format', code: 'VALIDATION_ERROR' });

      const error = await client.extract({ transcriptText: 'Test' }).catch((e) => e);

      expect(error).toBeInstanceOf(HttpError);
      expect(error.statusCode).toBe(400);
      expect(error.body).toMatchObject({ code: 'VALIDATION_ERROR' });
    });

    it('should timeout after configured duration', async () => {
      client.setFallbackEnabled(false);
      handler = () => {
        /* never answer */
      };

      const error = await client.extract({ transcriptText: 'Test' }, { timeout: 50 }).catch((e) => e);

      expect(error).toBeInstanceOf(HttpError);
      expect(error.message).toBe('Request timeout');
      expect(error.statusCode).toBe(408);
    });
  });

  describe('Fallback', () => {
    it('should return a fallback that asks for manual review when the service fails', async () => {
      handler = (_req, res) => json(res, 400, { error: 'bad' });

      const result = await client.extract({ transcriptText: 'Test' });

      expect(result.symptoms).toEqual([]);
      expect(result.disclaimer).toMatch(/manual clinical review/i);
      expect(result.hasRedFlags).toBe(true);
      expect(result.redFlags).toEqual([
        expect.objectContaining({
          severity: 'MEDIUM',
          description: 'Entity extraction service unavailable',
          recommendedAction: 'Manual clinical review required',
        }),
      ]);
    });
  });

  describe('extractBatch', () => {
    it('should extract entities from multiple transcripts', async () => {
      handler = (_req, res) =>
        json(res, 200, {
          results: [extractionPayload, emptyPayload],
          total_count: 2,
          success_count: 2,
          error_count: 0,
          total_cost_usd: 0.02,
          total_processing_time_seconds: 2.5,
        });

      const result = await client.extractBatch({
        transcripts: [{ transcriptText: 'First', transcriptId: 'a' }, { transcriptText: 'Second', transcriptId: 'b' }],
        maxConcurrent: 2,
      });

      expect(seen[0].url).toBe('/api/v1/extract/batch');
      expect(seen[0].body.max_concurrent).toBe(2);
      expect(seen[0].body.transcripts.map((t: any) => t.transcript_id)).toEqual(['a', 'b']);
      expect(result.results).toHaveLength(2);
      expect(result.results[0].symptoms[0].text).toBe('chest pain');
      expect(result).toMatchObject({ totalCount: 2, successCount: 2, errorCount: 0, totalCostUsd: 0.02 });
    });

    it('should report partial failures in batch', async () => {
      handler = (_req, res) =>
        json(res, 200, { results: [extractionPayload], total_count: 2, success_count: 1, error_count: 1 });

      const result = await client.extractBatch({
        transcripts: [{ transcriptText: 'First' }, { transcriptText: 'Second' }],
      });

      expect(result.results).toHaveLength(1);
      expect(result.successCount).toBe(1);
      expect(result.errorCount).toBe(1);
    });

    it('should return one fallback per transcript when the service is down', async () => {
      handler = (_req, res) => json(res, 400, { error: 'bad' });

      const result = await client.extractBatch({
        transcripts: [{ transcriptText: 'First' }, { transcriptText: 'Second' }],
      });

      expect(result.results).toHaveLength(2);
      expect(result).toMatchObject({ totalCount: 2, successCount: 0, errorCount: 2 });
      expect(result.results[0].redFlags[0].recommendedAction).toBe('Manual clinical review required');
      expect(result.results.every((r) => r.hasRedFlags)).toBe(true);
    });
  });

  describe('healthCheck', () => {
    it('should return healthy status when service is up', async () => {
      handler = (_req, res) => json(res, 200, { status: 'healthy', version: '1.2.3' });

      const health = await client.healthCheck();

      expect(seen[0]).toMatchObject({ method: 'GET', url: '/health' });
      expect(health.status).toBe('HEALTHY');
      expect(health.version).toBe('1.2.3');
      expect(health.circuitState).toBe(CircuitState.CLOSED);
    });

    it('should return degraded status when the service says it is not healthy', async () => {
      handler = (_req, res) => json(res, 200, { status: 'starting' });

      expect((await client.healthCheck()).status).toBe('DEGRADED');
    });

    it('should return unhealthy status on error', async () => {
      handler = (_req, res) => json(res, 400, { error: 'bad' });

      const health = await client.healthCheck();

      expect(health.status).toBe('UNHEALTHY');
      expect(health.lastError).toContain('HTTP 400');
    });
  });

  describe('Circuit breaker integration', () => {
    const failUntilOpen = async () => {
      handler = (_req, res) => json(res, 400, { error: 'bad' });
      for (let i = 0; i < breaker.failureThreshold; i++) {
        await client.extract({ transcriptText: 'Test' });
      }
    };

    it('should open circuit after repeated failures', async () => {
      await failUntilOpen();

      expect(client.getCircuitState()).toBe(CircuitState.OPEN);
    });

    it('should stop calling the service and use fallback when circuit is open', async () => {
      await failUntilOpen();
      const callsBefore = seen.length;
      handler = (_req, res) => json(res, 200, extractionPayload);

      const result = await client.extract({ transcriptText: 'Test' });

      expect(seen.length).toBe(callsBefore);
      expect(result.redFlags[0].description).toBe('Entity extraction service unavailable');
    });
  });

  describe('Partial configuration', () => {
    it('should keep the defaults for settings that are not given', async () => {
      client = makeClient({ circuitBreaker: { failureThreshold: 2 }, retry: { maxRetries: 0 } });
      handler = (_req, res) => json(res, 400, { error: 'bad' });

      await client.extract({ transcriptText: 'Test' });
      expect(client.getCircuitState()).toBe(CircuitState.CLOSED);
      await client.extract({ transcriptText: 'Test' });

      expect(client.getCircuitState()).toBe(CircuitState.OPEN);
    });
  });

  describe('Retry behavior', () => {
    it('should retry on 503 Service Unavailable', async () => {
      handler = (_req, res) =>
        seen.length < 3 ? json(res, 503, { error: 'unavailable' }) : json(res, 200, extractionPayload);

      const result = await client.extract({ transcriptText: 'Test' });

      expect(seen).toHaveLength(3);
      expect(result.symptoms[0].text).toBe('chest pain');
    });

    it('should not retry on 400 Bad Request', async () => {
      client.setFallbackEnabled(false);
      handler = (_req, res) => json(res, 400, { error: 'bad' });

      await expect(client.extract({ transcriptText: 'Test' })).rejects.toThrow('HTTP 400');

      expect(seen).toHaveLength(1);
    });

    it('should not retry on 401 Unauthorized', async () => {
      client.setFallbackEnabled(false);
      handler = (_req, res) => json(res, 401, { error: 'unauthorized' });

      await expect(client.extract({ transcriptText: 'Test' })).rejects.toThrow('HTTP 401');

      expect(seen).toHaveLength(1);
    });
  });

  // Fallback is on by default: an invalid request is still an error, not "service unavailable".
  describe('Request validation', () => {
    it('should reject empty transcript', async () => {
      await expect(client.extract({ transcriptText: '' })).rejects.toThrow('Transcript text is required');

      expect(seen).toHaveLength(0);
    });

    it('should reject transcript exceeding max length', async () => {
      const oversized = 'a'.repeat(100 * 1024 + 1);

      await expect(client.extract({ transcriptText: oversized })).rejects.toThrow('exceeds maximum length');

      expect(seen).toHaveLength(0);
    });

    it('should reject an empty batch and a batch over 100 transcripts', async () => {
      await expect(client.extractBatch({ transcripts: [] })).rejects.toThrow('At least one transcript');
      await expect(
        client.extractBatch({ transcripts: Array.from({ length: 101 }, () => ({ transcriptText: 'x' })) })
      ).rejects.toThrow('Maximum 100 transcripts');

      expect(seen).toHaveLength(0);
    });
  });

  describe('Security', () => {
    it('should not include PHI in errors', async () => {
      client.setFallbackEnabled(false);
      handler = (_req, res) => json(res, 400, { error: 'Service error' });

      const error = await client
        .extract({ transcriptText: 'Patient John Doe, SSN 123-45-6789' })
        .catch((e) => e);

      expect(error).toBeInstanceOf(HttpError);
      expect(error.message).not.toContain('John Doe');
      expect(error.message).not.toContain('123-45-6789');
    });

    it('should include correlation ID in requests', async () => {
      await client.extract({ transcriptText: 'Test' }, { correlationId: 'corr-456' });

      expect(seen[0].headers['x-correlation-id']).toBe('corr-456');
    });
  });
});
