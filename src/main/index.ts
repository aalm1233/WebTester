import { app, BrowserWindow, ipcMain, session } from 'electron';
import path from 'path';
import { setupNetworkInterception } from './networkInterceptor';
import {
  scanInstalledPlugins,
  readPluginCode,
  installPluginFromFolder,
  uninstallPlugin,
} from './pluginService';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
  });

  // Allow webview partition to make requests to any URL
  const webviewSession = session.fromPartition('persist:webview');
  webviewSession.setPermissionRequestHandler((_wc, _permission, callback) => {
    callback(true);
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  setupNetworkInterception();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

ipcMain.on('window-control', (_event, action: string) => {
  if (!mainWindow) return;
  switch (action) {
    case 'minimize': mainWindow.minimize(); break;
    case 'maximize':
      mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
      break;
    case 'close': mainWindow.close(); break;
  }
});

// Plugin management IPC handlers
ipcMain.handle('plugin:scan-installed', () => {
  return scanInstalledPlugins();
});

ipcMain.handle('plugin:read-code', (_event, pluginId: string) => {
  return readPluginCode(pluginId);
});

ipcMain.handle('plugin:install-from-folder', async () => {
  return await installPluginFromFolder();
});

ipcMain.handle('plugin:uninstall', (_event, pluginId: string) => {
  return uninstallPlugin(pluginId);
});

export { mainWindow };
