import React, { useRef, useCallback, useState } from 'react';
import { useReplayStore } from '../replayStore';
import './ScriptPreview.css';

const ScriptPreview: React.FC = () => {
  const generatedScript = useReplayStore((s) => s.generatedScript);
  const renderError = useReplayStore((s) => s.renderError);
  const entries = useReplayStore((s) => s.entries);

  const [copied, setCopied] = useState(false);
  const contentRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleCopy = useCallback(async () => {
    if (!generatedScript) return;
    try {
      await navigator.clipboard.writeText(generatedScript);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard write failed silently
    }
  }, [generatedScript]);

  const handleContentScroll = useCallback(() => {
    if (contentRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = contentRef.current.scrollTop;
    }
  }, []);

  const lines = generatedScript ? generatedScript.split('\n') : [];
  const lineCount = lines.length;

  const renderBody = () => {
    if (renderError) {
      return (
        <div className="sp-error">
          <div className="sp-error-title">Render Error</div>
          <div className="sp-error-message">{renderError}</div>
        </div>
      );
    }

    if (entries.length === 0) {
      return (
        <div className="sp-empty">
          <span>No requests loaded. Import a recording or start capturing.</span>
        </div>
      );
    }

    return (
      <>
        <div className="sp-line-numbers" ref={lineNumbersRef}>
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <pre className="sp-content" ref={contentRef} onScroll={handleContentScroll}>
          {generatedScript}
        </pre>
      </>
    );
  };

  return (
    <div className="script-preview">
      <div className="script-preview-toolbar">
        <span className="sp-label">Output</span>
        <div>
          {copied ? (
            <span className="sp-copied">Copied!</span>
          ) : (
            <button
              className="sp-btn"
              onClick={handleCopy}
              disabled={!generatedScript || entries.length === 0}
            >
              Copy All
            </button>
          )}
        </div>
      </div>
      <div className="script-preview-body">
        {renderBody()}
      </div>
    </div>
  );
};

export default ScriptPreview;
