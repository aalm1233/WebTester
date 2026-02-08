import React from 'react';

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  icon?: string;
}

export interface PluginContext {
  eventBus: EventBus;
}

export interface Plugin {
  manifest: PluginManifest;
  activate: (context: PluginContext) => void;
  deactivate: () => void;
  getComponent: () => React.ComponentType<{ context: PluginContext }>;
}

export type EventHandler = (...args: any[]) => void;

export class EventBus {
  private listeners: Map<string, Set<EventHandler>> = new Map();

  on(event: string, handler: EventHandler): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);
  }

  off(event: string, handler: EventHandler): void {
    this.listeners.get(event)?.delete(handler);
  }

  emit(event: string, ...args: any[]): void {
    this.listeners.get(event)?.forEach((handler) => {
      try {
        handler(...args);
      } catch (e) {
        console.error(`EventBus error in handler for "${event}":`, e);
      }
    });
  }

  clear(): void {
    this.listeners.clear();
  }
}
