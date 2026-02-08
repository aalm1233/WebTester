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

export function setupNetworkInterception() {
  ipcMain.handle('network:start-recording', (event, webContentsId: number) => {
    targetWebContentsId = webContentsId;
    senderWebContents = event.sender;
    isRecording = true;

    const wc = webContents.fromId(webContentsId);
    if (!wc) return { success: false, error: 'WebContents not found' };

    const ses = wc.session;

    ses.webRequest.onBeforeSendHeaders((details, callback) => {
      if (isRecording && details.webContentsId === targetWebContentsId) {
        const uploadData = details.uploadData
          ? details.uploadData
              .map((item) => {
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
      callback({ cancel: false, requestHeaders: details.requestHeaders });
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

    return { success: true };
  });

  ipcMain.handle('network:stop-recording', () => {
    isRecording = false;
    pendingRequests.clear();
    return { success: true };
  });

  ipcMain.handle('network:get-response-body', async (_event, webContentsId: number, requestUrl: string) => {
    try {
      const wc = webContents.fromId(webContentsId);
      if (!wc) return { success: false, error: 'WebContents not found' };

      // Use debugger to get response body
      wc.debugger.attach('1.3');
      // Note: Getting response body after the fact is complex in Electron.
      // For now, we capture headers and metadata. Response body capture
      // would require protocol interception or debugger protocol.
      wc.debugger.detach();
      return { success: false, error: 'Response body capture not yet implemented' };
    } catch (e) {
      return { success: false, error: String(e) };
    }
  });
}
