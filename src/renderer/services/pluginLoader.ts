import React from 'react';
import { Plugin, PluginContext, PluginManifest } from '../../shared/plugins/pluginAPI';
import { ExternalPluginManifest } from '../../shared/types';

/**
 * Load an external plugin from its manifest and source code.
 * The plugin JS should be a UMD-style bundle that assigns to `exports`:
 *   exports.activate = function(ctx) { ... }
 *   exports.deactivate = function() { ... }
 *   exports.getComponent = function() { ... }
 */
export function loadExternalPlugin(
  manifest: ExternalPluginManifest,
  code: string
): Plugin {
  const exports: Record<string, any> = {};

  try {
    const factory = new Function('React', 'exports', code);
    factory(React, exports);
  } catch (err) {
    throw new Error(`Failed to execute plugin "${manifest.id}": ${err}`);
  }

  // Support esbuild IIFE output where plugin is at exports.default
  const source = exports.default ?? exports;

  const plugin: Plugin = {
    manifest: {
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      description: manifest.description,
      icon: manifest.icon,
    },
    activate: typeof source.activate === 'function'
      ? source.activate
      : () => {},
    deactivate: typeof source.deactivate === 'function'
      ? source.deactivate
      : () => {},
    getComponent: typeof source.getComponent === 'function'
      ? source.getComponent
      : () => {
          const Fallback: React.FC = () =>
            React.createElement('div', { style: { padding: 20, color: '#888' } },
              `Plugin "${manifest.name}" has no UI component.`
            );
          return Fallback;
        },
  };

  validatePlugin(plugin);
  return plugin;
}

function validatePlugin(plugin: Plugin): void {
  const { manifest } = plugin;
  if (!manifest.id || typeof manifest.id !== 'string') {
    throw new Error('Plugin manifest missing "id"');
  }
  if (!manifest.name || typeof manifest.name !== 'string') {
    throw new Error('Plugin manifest missing "name"');
  }
  if (typeof plugin.activate !== 'function') {
    throw new Error('Plugin missing "activate" function');
  }
  if (typeof plugin.deactivate !== 'function') {
    throw new Error('Plugin missing "deactivate" function');
  }
  if (typeof plugin.getComponent !== 'function') {
    throw new Error('Plugin missing "getComponent" function');
  }
}

/**
 * Scan and load all installed external plugins.
 * Returns an array of successfully loaded plugins.
 */
export async function loadAllExternalPlugins(): Promise<Plugin[]> {
  const manifests = await window.electronAPI.pluginScanInstalled();
  const plugins: Plugin[] = [];

  for (const manifest of manifests) {
    try {
      const code = await window.electronAPI.pluginReadCode(manifest.id);
      if (!code) {
        console.warn(`Plugin "${manifest.id}": could not read code, skipping`);
        continue;
      }
      const plugin = loadExternalPlugin(manifest, code);
      plugins.push(plugin);
    } catch (err) {
      console.error(`Failed to load plugin "${manifest.id}":`, err);
    }
  }

  return plugins;
}
