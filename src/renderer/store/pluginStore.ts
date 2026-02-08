import { create } from 'zustand';
import { Plugin, PluginContext, EventBus } from '../../shared/plugins/pluginAPI';
import { loadAllExternalPlugins, loadExternalPlugin } from '../services/pluginLoader';

const eventBus = new EventBus();

export interface PluginEntry {
  plugin: Plugin;
  enabled: boolean;
  builtin: boolean;
}

interface PluginStore {
  plugins: Map<string, PluginEntry>;
  activePluginId: string | null;
  eventBus: EventBus;
  registerPlugin: (plugin: Plugin, builtin?: boolean) => void;
  unregisterPlugin: (pluginId: string) => void;
  enablePlugin: (pluginId: string) => void;
  disablePlugin: (pluginId: string) => void;
  setActivePlugin: (pluginId: string | null) => void;
  getPluginContext: () => PluginContext;
  getEnabledPlugins: () => PluginEntry[];
  loadExternalPlugins: () => Promise<void>;
  installExternalPlugin: () => Promise<string | null>;
  uninstallExternalPlugin: (pluginId: string) => Promise<boolean>;
}

export const usePluginStore = create<PluginStore>((set, get) => ({
  plugins: new Map(),
  activePluginId: null,
  eventBus,

  registerPlugin: (plugin: Plugin, builtin = true) => {
    set((state) => {
      const plugins = new Map(state.plugins);
      plugins.set(plugin.manifest.id, { plugin, enabled: false, builtin });
      return { plugins };
    });
  },

  unregisterPlugin: (pluginId: string) => {
    const entry = get().plugins.get(pluginId);
    if (entry?.enabled) {
      entry.plugin.deactivate();
    }
    set((state) => {
      const plugins = new Map(state.plugins);
      plugins.delete(pluginId);
      const activePluginId = state.activePluginId === pluginId ? null : state.activePluginId;
      return { plugins, activePluginId };
    });
  },

  enablePlugin: (pluginId: string) => {
    const entry = get().plugins.get(pluginId);
    if (!entry || entry.enabled) return;
    entry.plugin.activate(get().getPluginContext());
    set((state) => {
      const plugins = new Map(state.plugins);
      plugins.set(pluginId, { ...entry, enabled: true });
      const activePluginId = state.activePluginId ?? pluginId;
      return { plugins, activePluginId };
    });
  },

  disablePlugin: (pluginId: string) => {
    const entry = get().plugins.get(pluginId);
    if (!entry || !entry.enabled) return;
    entry.plugin.deactivate();
    set((state) => {
      const plugins = new Map(state.plugins);
      plugins.set(pluginId, { ...entry, enabled: false });
      const activePluginId = state.activePluginId === pluginId ? null : state.activePluginId;
      return { plugins, activePluginId };
    });
  },

  setActivePlugin: (pluginId: string | null) => {
    set({ activePluginId: pluginId });
  },

  getPluginContext: () => ({
    eventBus: get().eventBus,
  }),

  getEnabledPlugins: () => {
    return Array.from(get().plugins.values()).filter((e) => e.enabled);
  },

  loadExternalPlugins: async () => {
    try {
      const plugins = await loadAllExternalPlugins();
      const { registerPlugin } = get();
      for (const plugin of plugins) {
        registerPlugin(plugin, false);
      }
    } catch (err) {
      console.error('Failed to load external plugins:', err);
    }
  },

  installExternalPlugin: async () => {
    try {
      const manifest = await window.electronAPI.pluginInstall();
      if (!manifest) return null;

      const code = await window.electronAPI.pluginReadCode(manifest.id);
      if (!code) throw new Error('Failed to read installed plugin code');

      const plugin = loadExternalPlugin(manifest, code);
      get().registerPlugin(plugin, false);
      return manifest.id;
    } catch (err) {
      console.error('Failed to install plugin:', err);
      throw err;
    }
  },

  uninstallExternalPlugin: async (pluginId: string) => {
    const entry = get().plugins.get(pluginId);
    if (!entry || entry.builtin) return false;

    // Disable first if enabled
    if (entry.enabled) {
      get().disablePlugin(pluginId);
    }

    // Remove from file system
    const removed = await window.electronAPI.pluginUninstall(pluginId);
    if (!removed) return false;

    // Unregister from store
    get().unregisterPlugin(pluginId);
    return true;
  },
}));
