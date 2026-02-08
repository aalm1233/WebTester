import { app, dialog } from 'electron';
import path from 'path';
import fs from 'fs';

export interface ExternalPluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  main: string;
  icon?: string;
}

function getPluginsDir(): string {
  return path.join(app.getPath('userData'), 'plugins');
}

function ensurePluginsDir(): void {
  const dir = getPluginsDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function scanInstalledPlugins(): ExternalPluginManifest[] {
  ensurePluginsDir();
  const dir = getPluginsDir();
  const results: ExternalPluginManifest[] = [];

  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const manifestPath = path.join(dir, entry.name, 'manifest.json');
    if (!fs.existsSync(manifestPath)) continue;

    try {
      const raw = fs.readFileSync(manifestPath, 'utf-8');
      const manifest = JSON.parse(raw) as ExternalPluginManifest;
      if (manifest.id && manifest.name && manifest.main) {
        results.push(manifest);
      }
    } catch {
      // skip invalid plugins
    }
  }

  return results;
}

export function readPluginCode(pluginId: string): string | null {
  ensurePluginsDir();
  const dir = getPluginsDir();
  const manifestPath = path.join(dir, pluginId, 'manifest.json');

  if (!fs.existsSync(manifestPath)) return null;

  try {
    const raw = fs.readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(raw) as ExternalPluginManifest;
    const codePath = path.join(dir, pluginId, manifest.main);
    if (!fs.existsSync(codePath)) return null;
    return fs.readFileSync(codePath, 'utf-8');
  } catch {
    return null;
  }
}

export async function installPluginFromFolder(): Promise<ExternalPluginManifest | null> {
  const result = await dialog.showOpenDialog({
    title: 'Select Plugin Folder',
    properties: ['openDirectory'],
  });

  if (result.canceled || result.filePaths.length === 0) return null;

  const sourcePath = result.filePaths[0];
  const manifestPath = path.join(sourcePath, 'manifest.json');

  if (!fs.existsSync(manifestPath)) {
    throw new Error('No manifest.json found in selected folder');
  }

  const raw = fs.readFileSync(manifestPath, 'utf-8');
  const manifest = JSON.parse(raw) as ExternalPluginManifest;

  if (!manifest.id || !manifest.name || !manifest.main) {
    throw new Error('Invalid manifest.json: missing required fields (id, name, main)');
  }

  const mainFile = path.join(sourcePath, manifest.main);
  if (!fs.existsSync(mainFile)) {
    throw new Error(`Plugin entry file "${manifest.main}" not found`);
  }

  ensurePluginsDir();
  const destPath = path.join(getPluginsDir(), manifest.id);

  // Remove existing if present
  if (fs.existsSync(destPath)) {
    fs.rmSync(destPath, { recursive: true, force: true });
  }

  // Copy plugin folder
  fs.cpSync(sourcePath, destPath, { recursive: true });

  return manifest;
}

export function uninstallPlugin(pluginId: string): boolean {
  ensurePluginsDir();
  const pluginPath = path.join(getPluginsDir(), pluginId);

  if (!fs.existsSync(pluginPath)) return false;

  fs.rmSync(pluginPath, { recursive: true, force: true });
  return true;
}
