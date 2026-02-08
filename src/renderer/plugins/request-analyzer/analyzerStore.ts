import { create } from 'zustand';
import { CapturedEntry } from '../../../shared/types';
import { AnalysisResult, analyzeCorrelations } from './analysisEngine';

interface AnalyzerStore {
  entries: CapturedEntry[];
  result: AnalysisResult | null;
  isAnalyzing: boolean;
  selectedCorrelationIndex: number | null;
  setEntries: (entries: CapturedEntry[]) => void;
  addEntry: (entry: CapturedEntry) => void;
  clearEntries: () => void;
  runAnalysis: () => void;
  setSelectedCorrelationIndex: (index: number | null) => void;
}

export const useAnalyzerStore = create<AnalyzerStore>((set, get) => ({
  entries: [],
  result: null,
  isAnalyzing: false,
  selectedCorrelationIndex: null,

  setEntries: (entries) => set({ entries, result: null }),
  addEntry: (entry) => set((state) => ({ entries: [...state.entries, entry], result: null })),
  clearEntries: () => set({ entries: [], result: null, selectedCorrelationIndex: null }),

  runAnalysis: () => {
    set({ isAnalyzing: true });
    const { entries } = get();
    // Run analysis (synchronous for now, could be async for large datasets)
    const result = analyzeCorrelations(entries);
    set({ result, isAnalyzing: false });
  },

  setSelectedCorrelationIndex: (selectedCorrelationIndex) => set({ selectedCorrelationIndex }),
}));
