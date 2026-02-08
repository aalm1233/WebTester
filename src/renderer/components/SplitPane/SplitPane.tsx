import React, { useCallback, useRef, useEffect } from 'react';
import './SplitPane.css';

interface SplitPaneProps {
  left: React.ReactNode;
  right: React.ReactNode;
  splitPosition: number;
  onSplitChange: (position: number) => void;
  minLeft?: number;
  minRight?: number;
  rightCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const SplitPane: React.FC<SplitPaneProps> = ({
  left,
  right,
  splitPosition,
  onSplitChange,
  minLeft = 30,
  minRight = 20,
  rightCollapsed = false,
  onToggleCollapse,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (rightCollapsed) return;
    e.preventDefault();
    isDragging.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [rightCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const percent = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(Math.max(percent, minLeft), 100 - minRight);
      onSplitChange(clamped);
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [minLeft, minRight, onSplitChange]);

  return (
    <div className={`split-pane ${rightCollapsed ? 'right-collapsed' : ''}`} ref={containerRef}>
      <div
        className="split-pane-left"
        style={{ width: rightCollapsed ? '100%' : `${splitPosition}%` }}
      >
        {left}
      </div>
      <div
        className={`split-pane-divider ${rightCollapsed ? 'collapsed' : ''}`}
        onMouseDown={handleMouseDown}
      >
        {onToggleCollapse && (
          <button
            className="split-pane-collapse-btn"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse();
            }}
            title={rightCollapsed ? 'Expand workspace' : 'Collapse workspace'}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {rightCollapsed ? (
                <polyline points="15 18 9 12 15 6" />
              ) : (
                <polyline points="9 18 15 12 9 6" />
              )}
            </svg>
          </button>
        )}
        {!rightCollapsed && <div className="split-pane-divider-line" />}
      </div>
      {!rightCollapsed && (
        <div className="split-pane-right" style={{ width: `${100 - splitPosition}%` }}>
          {right}
        </div>
      )}
    </div>
  );
};

export default SplitPane;
