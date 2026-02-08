import React, { useEffect, useState, useCallback } from 'react';
import { Plugin, PluginContext } from '../../../shared/plugins/pluginAPI';
import { CapturedEntry } from '../../../shared/types';
import { useReplayStore } from './replayStore';
import ReplayToolbar from './components/ReplayToolbar';
import TemplateEditor from './components/TemplateEditor';
import ScriptPreview from './components/ScriptPreview';
import './ScriptReplay.css';

type ViewMode = 'split' | 'editor' | 'preview';

const ScriptReplayComponent: React.FC<{ context: PluginContext }> = ({ context }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const addEntry = useReplayStore((s) => s.addEntry);
  const clearEntries = useReplayStore((s) => s.clearEntries);

  useEffect(() => {
    const handleCapture = (entry: CapturedEntry) => {
      addEntry(entry);
    };
    const handleClear = () => {
      clearEntries();
    };

    context.eventBus.on('rest-recorder:request-captured', handleCapture);
    context.eventBus.on('rest-recorder:entries-cleared', handleClear);

    return () => {
      context.eventBus.off('rest-recorder:request-captured', handleCapture);
      context.eventBus.off('rest-recorder:entries-cleared', handleClear);
    };
  }, [context.eventBus, addEntry, clearEntries]);

  return (
    <div className="script-replay">
      <ReplayToolbar />
      <div className="script-replay-body">
        {(viewMode === 'split' || viewMode === 'editor') && (
          <div className="script-replay-editor-pane">
            <TemplateEditor />
          </div>
        )}
        {(viewMode === 'split' || viewMode === 'preview') && (
          <div className="script-replay-preview-pane">
            <ScriptPreview />
          </div>
        )}
      </div>
    </div>
  );
};

const scriptReplayPlugin: Plugin = {
  manifest: {
    id: 'script-replay',
    name: 'Script Replay',
    version: '1.0.0',
    description: 'Generate replay scripts from REST recordings using customizable templates',
  },
  activate: (context) => {
    context.eventBus.emit('plugin:activated', 'script-replay');
  },
  deactivate: () => {
    useReplayStore.getState().clearEntries();
  },
  getComponent: () => ScriptReplayComponent,
};

export default scriptReplayPlugin;
