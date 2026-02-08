import { create } from 'zustand';

interface AppState {
  url: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  activePluginId: string | null;
  splitPosition: number;
  workspaceCollapsed: boolean;
  setUrl: (url: string) => void;
  setIsLoading: (loading: boolean) => void;
  setCanGoBack: (can: boolean) => void;
  setCanGoForward: (can: boolean) => void;
  setActivePluginId: (id: string | null) => void;
  setSplitPosition: (pos: number) => void;
  setWorkspaceCollapsed: (collapsed: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  url: 'about:blank',
  isLoading: false,
  canGoBack: false,
  canGoForward: false,
  activePluginId: null,
  splitPosition: 65,
  workspaceCollapsed: false,
  setUrl: (url) => set({ url }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setCanGoBack: (canGoBack) => set({ canGoBack }),
  setCanGoForward: (canGoForward) => set({ canGoForward }),
  setActivePluginId: (activePluginId) => set({ activePluginId }),
  setSplitPosition: (splitPosition) => set({ splitPosition }),
  setWorkspaceCollapsed: (workspaceCollapsed) => set({ workspaceCollapsed }),
}));
