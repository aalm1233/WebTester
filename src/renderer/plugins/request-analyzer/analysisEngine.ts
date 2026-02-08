import { CapturedEntry } from '../../../shared/types';

export interface ParameterCorrelation {
  sourceRequestId: string;
  sourceField: string;
  sourcePath: string;
  targetRequestId: string;
  targetField: string;
  targetPath: string;
  value: string;
}

export interface CallChainNode {
  entry: CapturedEntry;
  children: CallChainNode[];
  correlations: ParameterCorrelation[];
}

export interface AnalysisResult {
  correlations: ParameterCorrelation[];
  callChains: CallChainNode[];
  summary: {
    totalRequests: number;
    totalCorrelations: number;
    chainDepth: number;
  };
}

function extractValues(obj: any, prefix: string = ''): Map<string, string> {
  const values = new Map<string, string>();
  if (obj === null || obj === undefined) return values;

  if (typeof obj === 'string' || typeof obj === 'number' || typeof obj === 'boolean') {
    const strVal = String(obj);
    if (strVal.length >= 2 && strVal.length <= 2000) {
      values.set(prefix || 'value', strVal);
    }
    return values;
  }

  if (Array.isArray(obj)) {
    obj.forEach((item, index) => {
      const childValues = extractValues(item, `${prefix}[${index}]`);
      childValues.forEach((v, k) => values.set(k, v));
    });
    return values;
  }

  if (typeof obj === 'object') {
    for (const [key, val] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${key}` : key;
      const childValues = extractValues(val, path);
      childValues.forEach((v, k) => values.set(k, v));
    }
  }

  return values;
}

function parseBody(body?: string): any {
  if (!body) return null;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

function extractUrlParams(url: string): Map<string, string> {
  const params = new Map<string, string>();
  try {
    const u = new URL(url);
    u.searchParams.forEach((value, key) => {
      params.set(`query.${key}`, value);
    });
    // Also extract path segments that look like IDs
    const segments = u.pathname.split('/').filter(Boolean);
    segments.forEach((seg, i) => {
      if (/^[a-f0-9-]{8,}$/i.test(seg) || /^\d+$/.test(seg)) {
        params.set(`path[${i}]`, seg);
      }
    });
  } catch {
    // ignore
  }
  return params;
}

function getResponseValues(entry: CapturedEntry): Map<string, string> {
  const values = new Map<string, string>();

  // Extract from response headers
  if (entry.response.headers) {
    for (const [key, vals] of Object.entries(entry.response.headers)) {
      const headerVals = Array.isArray(vals) ? vals : [vals];
      headerVals.forEach((v, i) => {
        if (typeof v === 'string' && v.length >= 2) {
          values.set(`response.header.${key}[${i}]`, v);
        }
      });
    }
  }

  return values;
}

function getRequestTargetValues(entry: CapturedEntry): Map<string, string> {
  const values = new Map<string, string>();

  // URL parameters
  const urlParams = extractUrlParams(entry.request.url);
  urlParams.forEach((v, k) => values.set(`request.${k}`, v));

  // Request headers (selected ones that often carry tokens/IDs)
  const interestingHeaders = ['authorization', 'x-request-id', 'x-correlation-id', 'cookie', 'x-csrf-token'];
  if (entry.request.headers) {
    for (const [key, val] of Object.entries(entry.request.headers)) {
      if (interestingHeaders.includes(key.toLowerCase()) && typeof val === 'string') {
        values.set(`request.header.${key}`, val);
      }
    }
  }

  // Request body
  const body = parseBody(entry.request.body);
  if (body) {
    const bodyValues = extractValues(body, 'request.body');
    bodyValues.forEach((v, k) => values.set(k, v));
  }

  return values;
}

export function analyzeCorrelations(entries: CapturedEntry[]): AnalysisResult {
  const correlations: ParameterCorrelation[] = [];

  // For each pair of requests (source before target)
  for (let i = 0; i < entries.length; i++) {
    const source = entries[i];
    const sourceResponseValues = getResponseValues(source);

    // Also extract values from response body if parseable
    // (We don't have response body in current implementation, but headers are available)

    for (let j = i + 1; j < entries.length; j++) {
      const target = entries[j];
      const targetValues = getRequestTargetValues(target);

      // Find matching values
      sourceResponseValues.forEach((sourceValue, sourcePath) => {
        targetValues.forEach((targetValue, targetPath) => {
          if (sourceValue === targetValue && sourceValue.length >= 3) {
            correlations.push({
              sourceRequestId: source.id,
              sourceField: 'response',
              sourcePath,
              targetRequestId: target.id,
              targetField: 'request',
              targetPath,
              value: sourceValue,
            });
          }
        });
      });
    }
  }

  // Build call chains
  const callChains = buildCallChains(entries, correlations);
  const chainDepth = callChains.reduce((max, chain) => Math.max(max, getChainDepth(chain)), 0);

  return {
    correlations,
    callChains,
    summary: {
      totalRequests: entries.length,
      totalCorrelations: correlations.length,
      chainDepth,
    },
  };
}

function buildCallChains(entries: CapturedEntry[], correlations: ParameterCorrelation[]): CallChainNode[] {
  // Find root requests (those that are not targets of any correlation)
  const targetIds = new Set(correlations.map((c) => c.targetRequestId));
  const entryMap = new Map(entries.map((e) => [e.id, e]));

  // Build adjacency: source -> targets
  const childMap = new Map<string, Set<string>>();
  const correlationMap = new Map<string, ParameterCorrelation[]>();

  correlations.forEach((c) => {
    if (!childMap.has(c.sourceRequestId)) {
      childMap.set(c.sourceRequestId, new Set());
    }
    childMap.get(c.sourceRequestId)!.add(c.targetRequestId);

    const key = `${c.sourceRequestId}->${c.targetRequestId}`;
    if (!correlationMap.has(key)) {
      correlationMap.set(key, []);
    }
    correlationMap.get(key)!.push(c);
  });

  function buildNode(entryId: string, visited: Set<string>): CallChainNode | null {
    const entry = entryMap.get(entryId);
    if (!entry || visited.has(entryId)) return null;

    visited.add(entryId);
    const children: CallChainNode[] = [];
    const nodeCorrelations: ParameterCorrelation[] = [];

    const childIds = childMap.get(entryId);
    if (childIds) {
      childIds.forEach((childId) => {
        const key = `${entryId}->${childId}`;
        const corrs = correlationMap.get(key) || [];
        nodeCorrelations.push(...corrs);

        const childNode = buildNode(childId, new Set(visited));
        if (childNode) {
          children.push(childNode);
        }
      });
    }

    return { entry, children, correlations: nodeCorrelations };
  }

  // Build trees from root nodes
  const roots: CallChainNode[] = [];
  entries.forEach((entry) => {
    if (!targetIds.has(entry.id)) {
      const node = buildNode(entry.id, new Set());
      if (node) {
        roots.push(node);
      }
    }
  });

  return roots;
}

function getChainDepth(node: CallChainNode): number {
  if (node.children.length === 0) return 1;
  return 1 + Math.max(...node.children.map(getChainDepth));
}
