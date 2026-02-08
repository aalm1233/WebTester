import React, { useCallback, useRef, useEffect, useState } from 'react';
import { useReplayStore } from '../replayStore';
import { validateTemplate } from '../templateEngine';
import './TemplateEditor.css';

interface TemplateEditorProps {
  // no props needed, uses store directly
}

const TemplateEditor: React.FC<TemplateEditorProps> = () => {
  const editingTemplate = useReplayStore((s) => s.editingTemplate);
  const setEditingTemplate = useReplayStore((s) => s.setEditingTemplate);
  const generateScript = useReplayStore((s) => s.generateScript);
  const getSelectedTemplate = useReplayStore((s) => s.getSelectedTemplate);
  const addCustomTemplate = useReplayStore((s) => s.addCustomTemplate);

  const [validationError, setValidationError] = useState<string | null>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lineCount = editingTemplate.split('\n').length;

  const handleScroll = useCallback(() => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  const debouncedGenerate = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      generateScript();
    }, 300);
  }, [generateScript]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const error = validateTemplate(editingTemplate);
    setValidationError(error);
  }, [editingTemplate]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value;
      setEditingTemplate(value);
      debouncedGenerate();
    },
    [setEditingTemplate, debouncedGenerate]
  );

  const handleSaveAsTemplate = useCallback(() => {
    const name = window.prompt('Enter template name:');
    if (!name || !name.trim()) return;

    const selectedTpl = getSelectedTemplate();
    const fileExtension = selectedTpl?.fileExtension ?? 'txt';

    addCustomTemplate({
      id: `custom-${Date.now()}`,
      name: name.trim(),
      description: `Custom template: ${name.trim()}`,
      template: editingTemplate,
      fileExtension,
      builtin: false,
    });
  }, [editingTemplate, getSelectedTemplate, addCustomTemplate]);

  const handleReset = useCallback(() => {
    const selectedTpl = getSelectedTemplate();
    if (selectedTpl) {
      setEditingTemplate(selectedTpl.template);
      debouncedGenerate();
    }
  }, [getSelectedTemplate, setEditingTemplate, debouncedGenerate]);

  return (
    <div className="template-editor">
      <div className="template-editor-toolbar">
        <span className="te-label">Template</span>
        <button className="te-btn" onClick={handleSaveAsTemplate}>
          Save as Template
        </button>
        <button className="te-btn" onClick={handleReset}>
          Reset
        </button>
      </div>
      <div className="template-editor-body">
        <div className="te-line-numbers" ref={lineNumbersRef}>
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="te-textarea"
          value={editingTemplate}
          onChange={handleChange}
          onScroll={handleScroll}
          placeholder="Enter Nunjucks template code..."
          spellCheck={false}
        />
      </div>
      {validationError && (
        <div className="te-error">{validationError}</div>
      )}
    </div>
  );
};

export default TemplateEditor;
