export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  icon?: string;
}

export interface PluginInstance {
  manifest: PluginManifest;
  enabled: boolean;
  component: React.ComponentType;
}

export interface NetworkRequest {
  id: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
}

export interface NetworkResponse {
  requestId: string;
  statusCode: number;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
}

export interface CapturedRequest {
  request: NetworkRequest;
  response?: NetworkResponse;
  duration?: number;
}

export interface ElectronAPI {
  send: (channel: string, data: unknown) => void;
  on: (channel: string, callback: (...args: unknown[]) => void) => void;
  invoke: (channel: string, data?: unknown) => Promise<unknown>;
  windowControl: (action: 'minimize' | 'maximize' | 'close') => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
