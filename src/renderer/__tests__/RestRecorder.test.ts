import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRecorderStore } from '../plugins/rest-recorder/recorderStore';
import { CapturedEntry } from '../../shared/types';

// Mock electronAPI
(global as any).window = {
  ...global.window,
  electronAPI: {
    on: jest.fn(),
    off: jest.fn(),
    invoke: jest.fn().mockResolvedValue({ success: true }),
    send: jest.fn(),
    windowControl: jest.fn(),
  },
};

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

describe('RecorderStore', () => {
  beforeEach(() => {
    const store = useRecorderStore.getState();
    store.clearEntries();
    store.setStatus('idle');
    store.setFilter('');
  });

  it('starts with idle status and empty entries', () => {
    const state = useRecorderStore.getState();
    expect(state.status).toBe('idle');
    expect(state.entries).toHaveLength(0);
  });

  it('adds entries', () => {
    useRecorderStore.getState().addEntry(mockEntry);
    expect(useRecorderStore.getState().entries).toHaveLength(1);
    expect(useRecorderStore.getState().entries[0].id).toBe('test-1');
  });

  it('clears entries', () => {
    useRecorderStore.getState().addEntry(mockEntry);
    useRecorderStore.getState().clearEntries();
    expect(useRecorderStore.getState().entries).toHaveLength(0);
  });

  it('changes recording status', () => {
    useRecorderStore.getState().setStatus('recording');
    expect(useRecorderStore.getState().status).toBe('recording');
    useRecorderStore.getState().setStatus('paused');
    expect(useRecorderStore.getState().status).toBe('paused');
  });

  it('filters entries by URL', () => {
    useRecorderStore.getState().addEntry(mockEntry);
    useRecorderStore.getState().addEntry({
      ...mockPostEntry,
      request: { ...mockPostEntry.request, url: 'https://api.example.com/posts' },
    });
    useRecorderStore.getState().setFilter('posts');
    const filtered = useRecorderStore.getState().getFilteredEntries();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].request.url).toContain('posts');
  });

  it('filters entries by method', () => {
    useRecorderStore.getState().addEntry(mockEntry);
    useRecorderStore.getState().addEntry(mockPostEntry);
    useRecorderStore.getState().setFilter('POST');
    const filtered = useRecorderStore.getState().getFilteredEntries();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].request.method).toBe('POST');
  });

  it('filters entries by status code', () => {
    useRecorderStore.getState().addEntry(mockEntry);
    useRecorderStore.getState().addEntry(mockPostEntry);
    useRecorderStore.getState().setFilter('201');
    const filtered = useRecorderStore.getState().getFilteredEntries();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].response.statusCode).toBe(201);
  });

  it('selects and deselects entries', () => {
    useRecorderStore.getState().setSelectedEntryId('test-1');
    expect(useRecorderStore.getState().selectedEntryId).toBe('test-1');
    useRecorderStore.getState().setSelectedEntryId(null);
    expect(useRecorderStore.getState().selectedEntryId).toBeNull();
  });

  it('exports entries as JSON', () => {
    useRecorderStore.getState().addEntry(mockEntry);
    useRecorderStore.getState().addEntry(mockPostEntry);
    const entries = useRecorderStore.getState().entries;
    const json = JSON.stringify(entries, null, 2);
    const parsed = JSON.parse(json);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].request.method).toBe('GET');
    expect(parsed[1].request.method).toBe('POST');
  });
});
