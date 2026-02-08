import React, { useCallback, useRef, useEffect } from 'react';
import './SplitPane.css';

interface SplitPaneProps {
  left: React.ReactNode;
  right: React.ReactNode;
  splitPosition: number;
  onSplitChange: (position: number) => void;
  minLeft?: number;
  minRight?: number;
}

const SplitPane: React.FC<SplitPaneProps> = ({
  left,
  right,
  splitPosition,
  onSplitChange,
  minLeft = 30,
  minRight = 20,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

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
    <div className="split-pane" ref={containerRef}>
      <div className="split-pane-left" style={{ width: `${splitPosition}%` }}>
        {left}
      </div>
      <div className="split-pane-divider" onMouseDown={handleMouseDown}>
        <div className="split-pane-divider-line" />
      </div>
      <div className="split-pane-right" style={{ width: `${100 - splitPosition}%` }}>
        {right}
      </div>
    </div>
  );
};

export default SplitPane;
