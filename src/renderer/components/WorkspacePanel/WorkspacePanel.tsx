import React from 'react';
import './WorkspacePanel.css';

interface WorkspacePanelProps {
  children?: React.ReactNode;
}

const WorkspacePanel: React.FC<WorkspacePanelProps> = ({ children }) => {
  return (
    <div className="workspace-panel">
      <div className="workspace-header">
        <span className="workspace-title">Workspace</span>
      </div>
      <div className="workspace-content">
        {children || (
          <div className="workspace-empty">
            <div className="workspace-empty-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <p className="workspace-empty-text">No plugins active</p>
            <p className="workspace-empty-hint">Install plugins to get started</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkspacePanel;
