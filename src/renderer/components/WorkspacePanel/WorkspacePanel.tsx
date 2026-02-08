import React from 'react';
import PluginManager from '../PluginManager/PluginManager';
import './WorkspacePanel.css';

const WorkspacePanel: React.FC = () => {
  return (
    <div className="workspace-panel">
      <PluginManager />
    </div>
  );
};

export default WorkspacePanel;
