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

export interface ElectronAPI {
  send: (channel: string, data: unknown) => void;
  on: (channel: string, callback: (...args: unknown[]) => void) => void;
  off: (channel: string, callback: (...args: unknown[]) => void) => void;
  invoke: (channel: string, ...args: unknown[]) => Promise<unknown>;
  windowControl: (action: 'minimize' | 'maximize' | 'close') => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
