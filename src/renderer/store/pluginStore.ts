import { create } from 'zustand';
import { Plugin, PluginContext, EventBus } from '../../shared/plugins/pluginAPI';

const eventBus = new EventBus();

interface PluginEntry {
  plugin: Plugin;
  enabled: boolean;
}

interface PluginStore {
  plugins: Map<string, PluginEntry>;
  activePluginId: string | null;
  eventBus: EventBus;
  registerPlugin: (plugin: Plugin) => void;
  unregisterPlugin: (pluginId: string) => void;
  enablePlugin: (pluginId: string) => void;
  disablePlugin: (pluginId: string) => void;
  setActivePlugin: (pluginId: string | null) => void;
  getPluginContext: () => PluginContext;
  getEnabledPlugins: () => PluginEntry[];
}

export const usePluginStore = create<PluginStore>((set, get) => ({
  plugins: new Map(),
  activePluginId: null,
  eventBus,

  registerPlugin: (plugin: Plugin) => {
    set((state) => {
      const plugins = new Map(state.plugins);
      plugins.set(plugin.manifest.id, { plugin, enabled: false });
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
}));
