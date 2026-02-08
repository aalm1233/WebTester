import React from 'react';
import { useRecorderStore, RecordingStatus } from '../recorderStore';
import './RecorderToolbar.css';

interface RecorderToolbarProps {
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
  onClear: () => void;
  onExport: () => void;
}

const RecorderToolbar: React.FC<RecorderToolbarProps> = ({
  onStart, onPause, onStop, onClear, onExport,
}) => {
  const { status, entries, filter, setFilter } = useRecorderStore();

  return (
    <div className="recorder-toolbar">
      <div className="recorder-controls">
        {status === 'idle' && (
          <button className="rec-btn rec-start" onClick={onStart} title="Start Recording">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="8" />
            </svg>
          </button>
        )}
        {status === 'recording' && (
          <button className="rec-btn rec-pause" onClick={onPause} title="Pause">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          </button>
        )}
        {status === 'paused' && (
          <button className="rec-btn rec-resume" onClick={onStart} title="Resume">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          </button>
        )}
        {status !== 'idle' && (
          <button className="rec-btn rec-stop" onClick={onStop} title="Stop">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="1" />
            </svg>
          </button>
        )}
        <button className="rec-btn" onClick={onClear} title="Clear" disabled={entries.length === 0}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        </button>
        <div className="rec-separator" />
        <button className="rec-btn" onClick={onExport} title="Export JSON" disabled={entries.length === 0}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
        </button>
      </div>

      <div className="recorder-status">
        {status === 'recording' && (
          <span className="rec-indicator recording">
            <span className="rec-dot" />
            REC
          </span>
        )}
        {status === 'paused' && (
          <span className="rec-indicator paused">PAUSED</span>
        )}
        <span className="rec-count">{entries.length} requests</span>
      </div>

      <div className="recorder-filter">
        <input
          type="text"
          className="rec-filter-input"
          placeholder="Filter..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
    </div>
  );
};

export default RecorderToolbar;
