import { useReplayStore } from '../plugins/script-replay/replayStore';
import { CapturedEntry } from '../../shared/types';
import { TemplateDefinition } from '../plugins/script-replay/defaultTemplates';

const mockEntry: CapturedEntry = {
  id: 'test-1',
  request: {
    url: 'https://api.example.com/users',
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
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
    body: '{"name":"test"}',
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

const mockCustomTemplate: TemplateDefinition = {
  id: 'custom-test',
  name: 'Custom Test Template',
  description: 'A custom template for testing',
  template: '{% for entry in entries %}{{ entry.request.method }} {{ entry.request.url }}\n{% endfor %}',
  fileExtension: 'txt',
  builtin: false,
};

describe('ReplayStore', () => {
  beforeEach(() => {
    const store = useReplayStore.getState();
    store.clearEntries();
    store.selectTemplate('curl');
    // Remove any custom templates that may have been added
    const customs = useReplayStore.getState().customTemplates;
    customs.forEach((t) => store.removeCustomTemplate(t.id));
  });

  it('should start with default state', () => {
    const state = useReplayStore.getState();
    expect(state.entries).toHaveLength(0);
    expect(state.selectedTemplateId).toBe('curl');
    expect(state.generatedScript).toBe('');
    expect(state.renderError).toBeNull();
    expect(state.customTemplates).toHaveLength(0);
    expect(state.isEditingCustom).toBe(false);
  });

  it('should add entries and generate script', () => {
    useReplayStore.getState().addEntry(mockEntry);
    const state = useReplayStore.getState();
    expect(state.entries).toHaveLength(1);
    expect(state.entries[0].id).toBe('test-1');
    expect(state.generatedScript).not.toBe('');
    expect(state.generatedScript).toContain('https://api.example.com/users');
  });

  it('should clear entries', () => {
    useReplayStore.getState().addEntry(mockEntry);
    useReplayStore.getState().addEntry(mockPostEntry);
    expect(useReplayStore.getState().entries).toHaveLength(2);

    useReplayStore.getState().clearEntries();
    const state = useReplayStore.getState();
    expect(state.entries).toHaveLength(0);
    expect(state.generatedScript).toBe('');
    expect(state.renderError).toBeNull();
  });

  it('should select different template', () => {
    useReplayStore.getState().addEntry(mockEntry);
    useReplayStore.getState().selectTemplate('python-requests');
    const state = useReplayStore.getState();
    expect(state.selectedTemplateId).toBe('python-requests');
    expect(state.generatedScript).toContain('import requests');
    expect(state.isEditingCustom).toBe(false);
  });

  it('should generate script with entries', () => {
    useReplayStore.getState().addEntry(mockEntry);
    useReplayStore.getState().addEntry(mockPostEntry);
    useReplayStore.getState().generateScript();
    const state = useReplayStore.getState();
    expect(state.generatedScript).not.toBe('');
    expect(state.generatedScript).toContain('GET');
    expect(state.generatedScript).toContain('POST');
    expect(state.renderError).toBeNull();
  });

  it('should import valid JSON recording', () => {
    const recording = JSON.stringify([mockEntry, mockPostEntry]);
    useReplayStore.getState().importRecording(recording);
    const state = useReplayStore.getState();
    expect(state.entries).toHaveLength(2);
    expect(state.entries[0].id).toBe('test-1');
    expect(state.entries[1].id).toBe('test-2');
    expect(state.generatedScript).not.toBe('');
    expect(state.renderError).toBeNull();
  });

  it('should reject invalid JSON (not array)', () => {
    const invalidJson = JSON.stringify({ not: 'an array' });
    useReplayStore.getState().importRecording(invalidJson);
    const state = useReplayStore.getState();
    expect(state.entries).toHaveLength(0);
    expect(state.renderError).toContain('expected an array');
  });

  it('should reject malformed JSON string', () => {
    useReplayStore.getState().importRecording('this is not json{{{');
    const state = useReplayStore.getState();
    expect(state.entries).toHaveLength(0);
    expect(state.renderError).toContain('Failed to parse JSON');
  });

  it('should add and remove custom templates', () => {
    useReplayStore.getState().addCustomTemplate(mockCustomTemplate);
    expect(useReplayStore.getState().customTemplates).toHaveLength(1);
    expect(useReplayStore.getState().customTemplates[0].id).toBe('custom-test');

    useReplayStore.getState().removeCustomTemplate('custom-test');
    expect(useReplayStore.getState().customTemplates).toHaveLength(0);
  });

  it('should reset to default template when removing selected custom template', () => {
    useReplayStore.getState().addCustomTemplate(mockCustomTemplate);
    useReplayStore.getState().selectTemplate('custom-test');
    expect(useReplayStore.getState().selectedTemplateId).toBe('custom-test');

    useReplayStore.getState().removeCustomTemplate('custom-test');
    const state = useReplayStore.getState();
    expect(state.selectedTemplateId).toBe('curl');
    expect(state.customTemplates).toHaveLength(0);
  });

  it('should return all templates including custom ones from getAllTemplates', () => {
    const defaultCount = useReplayStore.getState().getAllTemplates().length;
    useReplayStore.getState().addCustomTemplate(mockCustomTemplate);
    const allTemplates = useReplayStore.getState().getAllTemplates();
    expect(allTemplates).toHaveLength(defaultCount + 1);
    const ids = allTemplates.map((t) => t.id);
    expect(ids).toContain('curl');
    expect(ids).toContain('python-requests');
    expect(ids).toContain('js-fetch');
    expect(ids).toContain('custom-test');
  });
});
