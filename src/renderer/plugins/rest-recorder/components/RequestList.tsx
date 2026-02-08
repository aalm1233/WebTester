import React from 'react';
import { CapturedEntry } from '../../../../shared/types';
import { useRecorderStore } from '../recorderStore';
import './RequestList.css';

const METHOD_COLORS: Record<string, string> = {
  GET: '#00b894',
  POST: '#6c5ce7',
  PUT: '#fdcb6e',
  DELETE: '#e74c3c',
  PATCH: '#00cec9',
  OPTIONS: '#636e72',
  HEAD: '#636e72',
};

function getStatusColor(code: number): string {
  if (code < 300) return '#00b894';
  if (code < 400) return '#fdcb6e';
  if (code < 500) return '#e74c3c';
  return '#d63031';
}

function formatUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.pathname + u.search;
  } catch {
    return url;
  }
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

const RequestList: React.FC = () => {
  const { selectedEntryId, setSelectedEntryId, getFilteredEntries } = useRecorderStore();
  const entries = getFilteredEntries();

  if (entries.length === 0) {
    return (
      <div className="request-list-empty">
        <p>No requests captured</p>
      </div>
    );
  }

  return (
    <div className="request-list">
      <div className="request-list-header">
        <span className="rl-col rl-method">Method</span>
        <span className="rl-col rl-status">Status</span>
        <span className="rl-col rl-url">URL</span>
        <span className="rl-col rl-type">Type</span>
        <span className="rl-col rl-time">Time</span>
      </div>
      <div className="request-list-body">
        {entries.map((entry) => (
          <RequestRow
            key={entry.id}
            entry={entry}
            isSelected={entry.id === selectedEntryId}
            onClick={() => setSelectedEntryId(entry.id === selectedEntryId ? null : entry.id)}
          />
        ))}
      </div>
    </div>
  );
};

interface RequestRowProps {
  entry: CapturedEntry;
  isSelected: boolean;
  onClick: () => void;
}

const RequestRow: React.FC<RequestRowProps> = ({ entry, isSelected, onClick }) => {
  const methodColor = METHOD_COLORS[entry.request.method] || '#636e72';
  const statusColor = getStatusColor(entry.response.statusCode);

  return (
    <div
      className={`request-row ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <span className="rl-col rl-method" style={{ color: methodColor }}>
        {entry.request.method}
      </span>
      <span className="rl-col rl-status" style={{ color: statusColor }}>
        {entry.response.statusCode}
      </span>
      <span className="rl-col rl-url" title={entry.request.url}>
        {formatUrl(entry.request.url)}
      </span>
      <span className="rl-col rl-type">{entry.request.resourceType}</span>
      <span className="rl-col rl-time">{formatDuration(entry.duration)}</span>
    </div>
  );
};

export default RequestList;
