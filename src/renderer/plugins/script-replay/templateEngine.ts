import nunjucks from 'nunjucks';

const env = new nunjucks.Environment(null, {
  autoescape: false,
  trimBlocks: true,
  lstripBlocks: true,
});

// Custom filters
env.addFilter('jsonStringify', (val: unknown, indent?: number) => {
  return JSON.stringify(val, null, indent ?? 2);
});

env.addFilter('jsonParse', (val: string) => {
  try {
    return JSON.parse(val);
  } catch {
    return val;
  }
});

env.addFilter('urlEncode', (val: string) => {
  return encodeURIComponent(val);
});

env.addFilter('base64Encode', (val: string) => {
  return btoa(val);
});

env.addFilter('escapeShell', (val: string) => {
  return val.replace(/'/g, "'\\''");
});

env.addFilter('escapeString', (val: string) => {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
});

env.addFilter('toPairs', (obj: Record<string, unknown>) => {
  if (!obj || typeof obj !== 'object') return [];
  return Object.entries(obj);
});

env.addFilter('indent', (val: string, width: number, first?: boolean) => {
  const pad = ' '.repeat(width);
  const lines = val.split('\n');
  const indented = lines.map((line, i) => {
    if (i === 0 && !first) return line;
    return pad + line;
  });
  return indented.join('\n');
});

export function renderTemplate(
  templateStr: string,
  data: Record<string, unknown>
): string {
  return env.renderString(templateStr, data);
}

export function validateTemplate(templateStr: string): string | null {
  try {
    nunjucks.compile(templateStr, env);
    return null;
  } catch (e: unknown) {
    if (e instanceof Error) return e.message;
    return String(e);
  }
}

export { env };
