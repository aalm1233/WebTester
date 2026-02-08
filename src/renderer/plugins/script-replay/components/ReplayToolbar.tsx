import React, { useRef } from 'react';
import { useReplayStore } from '../replayStore';
import { TemplateDefinition } from '../defaultTemplates';
import './ReplayToolbar.css';

const ReplayToolbar: React.FC = () => {
  const {
    entries,
    selectedTemplateId,
    generatedScript,
    selectTemplate,
    importRecording,
    getAllTemplates,
    getSelectedTemplate,
  } = useReplayStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const templates: TemplateDefinition[] = getAllTemplates();

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      importRecording(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExport = () => {
    if (!generatedScript) return;
    const tpl = getSelectedTemplate();
    const ext = tpl?.fileExtension ?? 'txt';
    const blob = new Blob([generatedScript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `replay-script.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    if (!generatedScript) return;
    navigator.clipboard.writeText(generatedScript);
  };

  return (
    <div className="replay-toolbar">
      <div className="replay-controls">
        <select
          className="replay-select"
          value={selectedTemplateId}
          onChange={(e) => selectTemplate(e.target.value)}
          title="Select Template"
        >
          {templates.map((tpl) => (
            <option key={tpl.id} value={tpl.id}>
              {tpl.name}
            </option>
          ))}
        </select>

        <div className="replay-separator" />

        <button className="replay-btn" onClick={handleImportClick} title="Import JSON">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v12M7 10l5 5 5-5" />
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
          </svg>
        </button>

        <button className="replay-btn" onClick={handleExport} title="Export Script" disabled={!generatedScript}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
        </button>

        <button className="replay-btn" onClick={handleCopy} title="Copy to Clipboard" disabled={!generatedScript}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
        </button>
      </div>

      <div className="replay-status">
        <span className="replay-count">{entries.length} requests</span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
};

export default ReplayToolbar;
