import { create } from 'zustand';
import { CapturedEntry } from '@shared/types';
import { TemplateDefinition, defaultTemplates } from './defaultTemplates';
import { renderTemplate } from './templateEngine';

interface ReplayStore {
  entries: CapturedEntry[];
  selectedTemplateId: string;
  customTemplates: TemplateDefinition[];
  editingTemplate: string;
  isEditingCustom: boolean;
  generatedScript: string;
  renderError: string | null;
  addEntry: (entry: CapturedEntry) => void;
  setEntries: (entries: CapturedEntry[]) => void;
  clearEntries: () => void;
  selectTemplate: (id: string) => void;
  setEditingTemplate: (content: string) => void;
  setIsEditingCustom: (editing: boolean) => void;
  addCustomTemplate: (tpl: TemplateDefinition) => void;
  removeCustomTemplate: (id: string) => void;
  generateScript: () => void;
  importRecording: (json: string) => void;
  getAllTemplates: () => TemplateDefinition[];
  getSelectedTemplate: () => TemplateDefinition | undefined;
}

export const useReplayStore = create<ReplayStore>((set, get) => ({
  entries: [],
  selectedTemplateId: defaultTemplates[0].id,
  customTemplates: [],
  editingTemplate: defaultTemplates[0].template,
  isEditingCustom: false,
  generatedScript: '',
  renderError: null,

  addEntry: (entry) => {
    set((s) => ({ entries: [...s.entries, entry] }));
    get().generateScript();
  },

  setEntries: (entries) => {
    set({ entries });
    get().generateScript();
  },

  clearEntries: () => {
    set({ entries: [], generatedScript: '', renderError: null });
  },

  selectTemplate: (id) => {
    const all = get().getAllTemplates();
    const tpl = all.find((t) => t.id === id);
    if (tpl) {
      set({ selectedTemplateId: id, editingTemplate: tpl.template, isEditingCustom: false, renderError: null });
      get().generateScript();
    }
  },

  setEditingTemplate: (content) => {
    set({ editingTemplate: content, isEditingCustom: true });
  },

  setIsEditingCustom: (editing) => {
    set({ isEditingCustom: editing });
  },

  addCustomTemplate: (tpl) => {
    set((s) => ({ customTemplates: [...s.customTemplates, tpl] }));
  },

  removeCustomTemplate: (id) => {
    const state = get();
    set((s) => ({
      customTemplates: s.customTemplates.filter((t) => t.id !== id),
      selectedTemplateId: state.selectedTemplateId === id ? defaultTemplates[0].id : s.selectedTemplateId,
    }));
    if (state.selectedTemplateId === id) {
      set({ editingTemplate: defaultTemplates[0].template });
      get().generateScript();
    }
  },

  generateScript: () => {
    const { entries, editingTemplate } = get();
    if (entries.length === 0) {
      set({ generatedScript: '', renderError: null });
      return;
    }
    try {
      const result = renderTemplate(editingTemplate, { entries });
      set({ generatedScript: result, renderError: null });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      set({ renderError: msg });
    }
  },

  importRecording: (json) => {
    try {
      const data = JSON.parse(json);
      if (!Array.isArray(data)) {
        set({ renderError: 'Invalid format: expected an array of CapturedEntry' });
        return;
      }
      const valid = data.every(
        (e: Record<string, unknown>) =>
          e && typeof e === 'object' && e.request && e.response && typeof e.id === 'string'
      );
      if (!valid) {
        set({ renderError: 'Invalid format: entries must have id, request, and response fields' });
        return;
      }
      set({ entries: data as CapturedEntry[], renderError: null });
      get().generateScript();
    } catch {
      set({ renderError: 'Failed to parse JSON' });
    }
  },

  getAllTemplates: () => {
    return [...defaultTemplates, ...get().customTemplates];
  },

  getSelectedTemplate: () => {
    const all = get().getAllTemplates();
    return all.find((t) => t.id === get().selectedTemplateId);
  },
}));
