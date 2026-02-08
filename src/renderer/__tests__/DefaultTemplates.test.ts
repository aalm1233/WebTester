import { defaultTemplates, curlTemplate, pythonRequestsTemplate, jsFetchTemplate } from '../plugins/script-replay/defaultTemplates';
import { renderTemplate } from '../plugins/script-replay/templateEngine';
import { CapturedEntry } from '../../shared/types';

const mockGetEntry: CapturedEntry = {
  id: 'test-1',
  request: {
    url: 'https://api.example.com/users',
    method: 'GET',
    headers: { 'Accept': 'application/json', 'Authorization': 'Bearer token123' },
    resourceType: 'xhr',
    timestamp: Date.now(),
  },
  response: {
    statusCode: 200,
    headers: { 'content-type': ['application/json'] },
    fromCache: false,
    timestamp: Date.now() + 100,
  },
  duration: 100,
};

const mockPostEntry: CapturedEntry = {
  id: 'test-2',
  request: {
    url: 'https://api.example.com/users',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"name":"test","email":"test@example.com"}',
    resourceType: 'xhr',
    timestamp: Date.now(),
  },
  response: {
    statusCode: 201,
    headers: { 'content-type': ['application/json'] },
    fromCache: false,
    timestamp: Date.now() + 150,
  },
  duration: 150,
};

describe('defaultTemplates', () => {
  it('should have 3 default templates', () => {
    expect(defaultTemplates).toHaveLength(3);
  });

  it('should all be marked as builtin', () => {
    defaultTemplates.forEach((template) => {
      expect(template.builtin).toBe(true);
    });
  });

  it('should all have required fields', () => {
    defaultTemplates.forEach((template) => {
      expect(template.id).toBeDefined();
      expect(template.name).toBeDefined();
      expect(template.description).toBeDefined();
      expect(template.template).toBeDefined();
      expect(template.fileExtension).toBeDefined();
    });
  });
});

describe('cURL template', () => {
  it('should render GET request with correct curl command', () => {
    const result = renderTemplate(curlTemplate.template, { entries: [mockGetEntry] });
    expect(result).toContain('curl -X GET');
    expect(result).toContain('https://api.example.com/users');
  });

  it('should render POST request with -d flag for body', () => {
    const result = renderTemplate(curlTemplate.template, { entries: [mockPostEntry] });
    expect(result).toContain('curl -X POST');
    expect(result).toContain('-d');
    expect(result).toContain('{"name":"test","email":"test@example.com"}');
  });

  it('should include headers with -H flags', () => {
    const result = renderTemplate(curlTemplate.template, { entries: [mockGetEntry] });
    expect(result).toContain("-H 'Accept: application/json'");
    expect(result).toContain("-H 'Authorization: Bearer token123'");
  });

  it('should handle multiple entries', () => {
    const result = renderTemplate(curlTemplate.template, { entries: [mockGetEntry, mockPostEntry] });
    expect(result).toContain('# Request 1: GET');
    expect(result).toContain('# Request 2: POST');
  });
});

describe('Python requests template', () => {
  it('should render GET request with session.get', () => {
    const result = renderTemplate(pythonRequestsTemplate.template, { entries: [mockGetEntry] });
    expect(result).toContain('session.get(');
    expect(result).toContain('https://api.example.com/users');
  });

  it('should render POST request with data parameter', () => {
    const result = renderTemplate(pythonRequestsTemplate.template, { entries: [mockPostEntry] });
    expect(result).toContain('session.post(');
    expect(result).toContain('data=data_1');
    expect(result).toContain('{\\"name\\":\\"test\\",\\"email\\":\\"test@example.com\\"}');
  });

  it('should include headers dict', () => {
    const result = renderTemplate(pythonRequestsTemplate.template, { entries: [mockGetEntry] });
    expect(result).toContain('headers_1 =');
    expect(result).toContain('"Accept"');
    expect(result).toContain('"application/json"');
  });
});

describe('JavaScript fetch template', () => {
  it('should render GET request with fetch', () => {
    const result = renderTemplate(jsFetchTemplate.template, { entries: [mockGetEntry] });
    expect(result).toContain("await fetch('https://api.example.com/users'");
    expect(result).toContain("method: 'GET'");
  });

  it('should render POST request with body', () => {
    const result = renderTemplate(jsFetchTemplate.template, { entries: [mockPostEntry] });
    expect(result).toContain("method: 'POST'");
    expect(result).toContain('body:');
    expect(result).toContain('{\\"name\\":\\"test\\",\\"email\\":\\"test@example.com\\"}');
  });

  it('should include headers object', () => {
    const result = renderTemplate(jsFetchTemplate.template, { entries: [mockGetEntry] });
    expect(result).toContain('headers:');
    expect(result).toContain('"Accept"');
    expect(result).toContain('"application/json"');
  });
});
