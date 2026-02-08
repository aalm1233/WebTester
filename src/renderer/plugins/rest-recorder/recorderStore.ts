import { create } from 'zustand';
import { CapturedEntry } from '../../../shared/types';

export type RecordingStatus = 'idle' | 'recording' | 'paused';

interface RecorderStore {
  status: RecordingStatus;
  entries: CapturedEntry[];
  selectedEntryId: string | null;
  filter: string;
  setStatus: (status: RecordingStatus) => void;
  addEntry: (entry: CapturedEntry) => void;
  clearEntries: () => void;
  setSelectedEntryId: (id: string | null) => void;
  setFilter: (filter: string) => void;
  getFilteredEntries: () => CapturedEntry[];
}

export const useRecorderStore = create<RecorderStore>((set, get) => ({
  status: 'idle',
  entries: [],
  selectedEntryId: null,
  filter: '',

  setStatus: (status) => set({ status }),
  addEntry: (entry) => set((state) => ({ entries: [...state.entries, entry] })),
  clearEntries: () => set({ entries: [], selectedEntryId: null }),
  setSelectedEntryId: (selectedEntryId) => set({ selectedEntryId }),
  setFilter: (filter) => set({ filter }),

  getFilteredEntries: () => {
    const { entries, filter } = get();
    if (!filter) return entries;
    const lower = filter.toLowerCase();
    return entries.filter(
      (e) =>
        e.request.url.toLowerCase().includes(lower) ||
        e.request.method.toLowerCase().includes(lower) ||
        String(e.response.statusCode).includes(lower)
    );
  },
}));
