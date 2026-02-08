import React, { useState, useCallback, useEffect } from 'react';
import { useAppStore } from '../../store/appStore';
import './TitleBar.css';

interface TitleBarProps {
  onNavigate: (url: string) => void;
  onGoBack: () => void;
  onGoForward: () => void;
  onReload: () => void;
}

const TitleBar: React.FC<TitleBarProps> = ({ onNavigate, onGoBack, onGoForward, onReload }) => {
  const { url, isLoading, canGoBack, canGoForward, setUrl } = useAppStore();
  const [inputValue, setInputValue] = useState(url);

  useEffect(() => {
    setInputValue(url);
  }, [url]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    let finalUrl = inputValue.trim();
    if (finalUrl && !finalUrl.match(/^https?:\/\//)) {
      finalUrl = 'https://' + finalUrl;
    }
    setUrl(finalUrl);
    onNavigate(finalUrl);
  }, [inputValue, setUrl, onNavigate]);

  const handleWindowControl = useCallback((action: 'minimize' | 'maximize' | 'close') => {
    window.electronAPI?.windowControl(action);
  }, []);

  return (
    <div className="titlebar">
      <div className="titlebar-drag-region" />

      <div className="titlebar-nav">
        <button
          className="titlebar-btn nav-btn"
          onClick={onGoBack}
          disabled={!canGoBack}
          title="Back"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          className="titlebar-btn nav-btn"
          onClick={onGoForward}
          disabled={!canGoForward}
          title="Forward"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
        <button
          className="titlebar-btn nav-btn"
          onClick={onReload}
          title="Reload"
        >
          {isLoading ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
            </svg>
          )}
        </button>
      </div>

      <form className="titlebar-address" onSubmit={handleSubmit}>
        <div className="address-bar">
          <svg className="address-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            className="address-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={(e) => e.target.select()}
            placeholder="Enter URL..."
          />
          {isLoading && <div className="address-loading" />}
        </div>
      </form>

      <div className="titlebar-controls">
        <button className="titlebar-btn control-btn" onClick={() => handleWindowControl('minimize')}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect x="2" y="5.5" width="8" height="1" fill="currentColor" />
          </svg>
        </button>
        <button className="titlebar-btn control-btn" onClick={() => handleWindowControl('maximize')}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </button>
        <button className="titlebar-btn control-btn control-close" onClick={() => handleWindowControl('close')}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default TitleBar;
