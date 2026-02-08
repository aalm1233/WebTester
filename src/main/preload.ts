import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  send: (channel: string, data: unknown) => {
    ipcRenderer.send(channel, data);
  },
  on: (channel: string, callback: (...args: unknown[]) => void) => {
    ipcRenderer.on(channel, (_event, ...args) => callback(...args));
  },
  off: (channel: string, callback: (...args: unknown[]) => void) => {
    ipcRenderer.removeListener(channel, callback);
  },
  invoke: (channel: string, ...args: unknown[]) => {
    return ipcRenderer.invoke(channel, ...args);
  },
  windowControl: (action: 'minimize' | 'maximize' | 'close') => {
    ipcRenderer.send('window-control', action);
  },
  // Plugin management APIs
  pluginScanInstalled: () => {
    return ipcRenderer.invoke('plugin:scan-installed');
  },
  pluginReadCode: (pluginId: string) => {
    return ipcRenderer.invoke('plugin:read-code', pluginId);
  },
  pluginInstall: () => {
    return ipcRenderer.invoke('plugin:install-from-folder');
  },
  pluginUninstall: (pluginId: string) => {
    return ipcRenderer.invoke('plugin:uninstall', pluginId);
  },
});
