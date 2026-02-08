import React, { useEffect, useCallback } from 'react';
import { Plugin, PluginContext } from '../../../shared/plugins/pluginAPI';
import { CapturedEntry } from '../../../shared/types';
import { useRecorderStore } from './recorderStore';
import RecorderToolbar from './components/RecorderToolbar';
import RequestList from './components/RequestList';
import RequestDetail from './components/RequestDetail';
import './RestRecorder.css';

const RestRecorderComponent: React.FC<{ context: PluginContext }> = ({ context }) => {
  const { status, entries, selectedEntryId, addEntry, setStatus, clearEntries } = useRecorderStore();

  useEffect(() => {
    const handler = (captured: CapturedEntry) => {
      if (useRecorderStore.getState().status === 'recording') {
        addEntry(captured);
        context.eventBus.emit('rest-recorder:request-captured', captured);
      }
    };

    window.electronAPI?.on('network:request-captured', handler);
    return () => {
      window.electronAPI?.off('network:request-captured', handler);
    };
  }, [addEntry, context.eventBus]);

  const handleStart = useCallback(async () => {
    // Find the webview element and get its webContentsId
    const webview = document.querySelector('webview') as any;
    if (webview && webview.getWebContentsId) {
      const webContentsId = webview.getWebContentsId();
      await window.electronAPI?.invoke('network:start-recording', webContentsId);
    }
    setStatus('recording');
  }, [setStatus]);

  const handlePause = useCallback(() => {
    setStatus('paused');
  }, [setStatus]);

  const handleStop = useCallback(async () => {
    await window.electronAPI?.invoke('network:stop-recording');
    setStatus('idle');
  }, [setStatus]);

  const handleClear = useCallback(() => {
    clearEntries();
    context.eventBus.emit('rest-recorder:entries-cleared');
  }, [clearEntries, context.eventBus]);

  const handleExport = useCallback(() => {
    const data = useRecorderStore.getState().entries;
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rest-recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return (
    <div className="rest-recorder">
      <RecorderToolbar
        onStart={handleStart}
        onPause={handlePause}
        onStop={handleStop}
        onClear={handleClear}
        onExport={handleExport}
      />
      <div className="rest-recorder-body">
        <RequestList />
        {selectedEntryId && <RequestDetail />}
      </div>
    </div>
  );
};

const restRecorderPlugin: Plugin = {
  manifest: {
    id: 'rest-recorder',
    name: 'REST Recorder',
    version: '1.0.0',
    description: 'Record and export RESTful requests from the browser',
  },
  activate: (context) => {
    context.eventBus.emit('plugin:activated', 'rest-recorder');
  },
  deactivate: () => {
    const store = useRecorderStore.getState();
    if (store.status !== 'idle') {
      window.electronAPI?.invoke('network:stop-recording');
      store.setStatus('idle');
    }
  },
  getComponent: () => RestRecorderComponent,
};

export default restRecorderPlugin;
