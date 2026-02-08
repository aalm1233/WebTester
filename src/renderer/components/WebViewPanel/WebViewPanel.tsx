import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useAppStore } from '../../store/appStore';
import './WebViewPanel.css';

export interface WebViewPanelHandle {
  navigate: (url: string) => void;
  goBack: () => void;
  goForward: () => void;
  reload: () => void;
}

const WebViewPanel = forwardRef<WebViewPanelHandle>((_props, ref) => {
  const webviewRef = useRef<Electron.WebviewTag | null>(null);
  const { url, setUrl, setIsLoading, setCanGoBack, setCanGoForward } = useAppStore();

  useImperativeHandle(ref, () => ({
    navigate: (newUrl: string) => {
      if (webviewRef.current) {
        webviewRef.current.src = newUrl;
      }
    },
    goBack: () => webviewRef.current?.goBack(),
    goForward: () => webviewRef.current?.goForward(),
    reload: () => webviewRef.current?.reload(),
  }));

  useEffect(() => {
    const webview = webviewRef.current;
    if (!webview) return;

    const handleStartLoading = () => setIsLoading(true);
    const handleStopLoading = () => {
      setIsLoading(false);
      setCanGoBack(webview.canGoBack());
      setCanGoForward(webview.canGoForward());
    };
    const handleNavigate = (e: Electron.DidNavigateEvent) => {
      setUrl(e.url);
      setCanGoBack(webview.canGoBack());
      setCanGoForward(webview.canGoForward());
    };

    webview.addEventListener('did-start-loading', handleStartLoading);
    webview.addEventListener('did-stop-loading', handleStopLoading);
    webview.addEventListener('did-navigate', handleNavigate as any);
    webview.addEventListener('did-navigate-in-page', handleNavigate as any);

    return () => {
      webview.removeEventListener('did-start-loading', handleStartLoading);
      webview.removeEventListener('did-stop-loading', handleStopLoading);
      webview.removeEventListener('did-navigate', handleNavigate as any);
      webview.removeEventListener('did-navigate-in-page', handleNavigate as any);
    };
  }, [setUrl, setIsLoading, setCanGoBack, setCanGoForward]);

  return (
    <div className="webview-panel">
      <webview
        ref={webviewRef as any}
        className="webview-content"
        src={url}
        partition="persist:webview"
        allowpopups={'true' as any}
      />
    </div>
  );
});

WebViewPanel.displayName = 'WebViewPanel';

export default WebViewPanel;
