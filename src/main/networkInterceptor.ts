import { ipcMain, webContents, session, WebContents } from 'electron';

interface PendingRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  resourceType: string;
  timestamp: number;
  uploadData?: string;
}

const pendingRequests = new Map<string, PendingRequest>();
let isRecording = false;
let targetWebContentsId: number | null = null;
let senderWebContents: WebContents | null = null;
let listenersAttached = false;

function attachListeners(ses: Electron.Session) {
  if (listenersAttached) return;
  listenersAttached = true;

  ses.webRequest.onBeforeSendHeaders((details, callback) => {
    if (isRecording && targetWebContentsId !== null && details.webContentsId === targetWebContentsId) {
      const uploadData = details.uploadData
        ? details.uploadData
            .map((item: any) => {
              if (item.bytes) return item.bytes.toString('utf-8');
              return '';
            })
            .join('')
        : undefined;

      pendingRequests.set(String(details.id), {
        url: details.url,
        method: details.method,
        headers: details.requestHeaders as Record<string, string>,
        resourceType: details.resourceType,
        timestamp: Date.now(),
        uploadData,
      });
    }
    callback({ requestHeaders: details.requestHeaders });
  });

  ses.webRequest.onCompleted((details) => {
    if (!isRecording || details.webContentsId !== targetWebContentsId) return;

    const pending = pendingRequests.get(String(details.id));
    if (!pending) return;
    pendingRequests.delete(String(details.id));

    const captured = {
      id: String(details.id) + '-' + Date.now(),
      request: {
        url: pending.url,
        method: pending.method,
        headers: pending.headers,
        body: pending.uploadData,
        resourceType: pending.resourceType,
        timestamp: pending.timestamp,
      },
      response: {
        statusCode: details.statusCode,
        headers: details.responseHeaders as Record<string, string[]>,
        fromCache: details.fromCache,
        timestamp: Date.now(),
      },
      duration: Date.now() - pending.timestamp,
    };

    senderWebContents?.send('network:request-captured', captured);
  });

  ses.webRequest.onErrorOccurred((details) => {
    if (!isRecording || details.webContentsId !== targetWebContentsId) return;
    pendingRequests.delete(String(details.id));
  });
}

export function setupNetworkInterception() {
  ipcMain.handle('network:start-recording', (event, webContentsId: number) => {
    targetWebContentsId = webContentsId;
    senderWebContents = event.sender;
    isRecording = true;

    const wc = webContents.fromId(webContentsId);
    if (!wc) return { success: false, error: 'WebContents not found' };

    attachListeners(wc.session);
    return { success: true };
  });

  ipcMain.handle('network:stop-recording', () => {
    isRecording = false;
    pendingRequests.clear();
    return { success: true };
  });
}
