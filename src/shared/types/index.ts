export interface CapturedEntry {
  id: string;
  request: {
    url: string;
    method: string;
    headers: Record<string, string>;
    body?: string;
    resourceType: string;
    timestamp: number;
  };
  response: {
    statusCode: number;
    headers: Record<string, string[]>;
    fromCache: boolean;
    timestamp: number;
  };
  duration: number;
}

export interface ExternalPluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  main: string;
  icon?: string;
}

export interface ElectronAPI {
  send: (channel: string, data: unknown) => void;
  on: (channel: string, callback: (...args: unknown[]) => void) => void;
  off: (channel: string, callback: (...args: unknown[]) => void) => void;
  invoke: (channel: string, ...args: unknown[]) => Promise<unknown>;
  windowControl: (action: 'minimize' | 'maximize' | 'close') => void;
  pluginScanInstalled: () => Promise<ExternalPluginManifest[]>;
  pluginReadCode: (pluginId: string) => Promise<string | null>;
  pluginInstall: () => Promise<ExternalPluginManifest | null>;
  pluginUninstall: (pluginId: string) => Promise<boolean>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
