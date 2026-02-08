import { analyzeCorrelations, AnalysisResult } from '../plugins/request-analyzer/analysisEngine';
import { CapturedEntry } from '../../shared/types';

function makeEntry(id: string, method: string, url: string, statusCode: number, overrides?: Partial<CapturedEntry>): CapturedEntry {
  return {
    id,
    request: {
      url,
      method,
      headers: {},
      resourceType: 'xhr',
      timestamp: Date.now(),
      ...overrides?.request,
    },
    response: {
      statusCode,
      headers: {},
      fromCache: false,
      timestamp: Date.now() + 100,
      ...overrides?.response,
    },
    duration: 100,
    ...overrides,
  };
}

describe('analysisEngine', () => {
  it('returns empty result for empty entries', () => {
    const result = analyzeCorrelations([]);
    expect(result.correlations).toHaveLength(0);
    expect(result.callChains).toHaveLength(0);
    expect(result.summary.totalRequests).toBe(0);
  });

  it('returns no correlations when there are no matching values', () => {
    const entries: CapturedEntry[] = [
      makeEntry('1', 'GET', 'https://api.example.com/users', 200),
      makeEntry('2', 'GET', 'https://api.example.com/posts', 200),
    ];
    const result = analyzeCorrelations(entries);
    expect(result.correlations).toHaveLength(0);
  });

  it('detects header value correlation between response and subsequent request', () => {
    const entries: CapturedEntry[] = [
      makeEntry('1', 'GET', 'https://api.example.com/auth', 200, {
        response: {
          statusCode: 200,
          headers: { 'x-auth-token': ['abc123token'] },
          fromCache: false,
          timestamp: Date.now(),
        },
      }),
      makeEntry('2', 'GET', 'https://api.example.com/data', 200, {
        request: {
          url: 'https://api.example.com/data',
          method: 'GET',
          headers: { authorization: 'abc123token' },
          resourceType: 'xhr',
          timestamp: Date.now() + 200,
        },
      }),
    ];
    const result = analyzeCorrelations(entries);
    expect(result.correlations.length).toBeGreaterThan(0);
    const corr = result.correlations[0];
    expect(corr.value).toBe('abc123token');
    expect(corr.sourceRequestId).toBe('1');
    expect(corr.targetRequestId).toBe('2');
  });

  it('builds call chains from correlations', () => {
    const entries: CapturedEntry[] = [
      makeEntry('1', 'GET', 'https://api.example.com/auth', 200, {
        response: {
          statusCode: 200,
          headers: { 'x-session': ['session-xyz-123'] },
          fromCache: false,
          timestamp: Date.now(),
        },
      }),
      makeEntry('2', 'GET', 'https://api.example.com/data', 200, {
        request: {
          url: 'https://api.example.com/data',
          method: 'GET',
          headers: { authorization: 'session-xyz-123' },
          resourceType: 'xhr',
          timestamp: Date.now() + 200,
        },
      }),
    ];
    const result = analyzeCorrelations(entries);
    expect(result.callChains.length).toBeGreaterThan(0);
    // First chain root should be entry 1 (not a target of any correlation)
    expect(result.callChains[0].entry.id).toBe('1');
    expect(result.callChains[0].children.length).toBeGreaterThan(0);
  });

  it('calculates correct summary statistics', () => {
    const entries: CapturedEntry[] = [
      makeEntry('1', 'GET', 'https://api.example.com/a', 200),
      makeEntry('2', 'POST', 'https://api.example.com/b', 201),
      makeEntry('3', 'GET', 'https://api.example.com/c', 200),
    ];
    const result = analyzeCorrelations(entries);
    expect(result.summary.totalRequests).toBe(3);
  });

  it('handles single request without errors', () => {
    const entries: CapturedEntry[] = [
      makeEntry('1', 'GET', 'https://api.example.com/test', 200),
    ];
    const result = analyzeCorrelations(entries);
    expect(result.summary.totalRequests).toBe(1);
    expect(result.correlations).toHaveLength(0);
    expect(result.callChains).toHaveLength(1);
  });
});
