import React, { useRef, useCallback, useEffect } from 'react';
import TitleBar from './components/TitleBar/TitleBar';
import WebViewPanel, { WebViewPanelHandle } from './components/WebViewPanel/WebViewPanel';
import WorkspacePanel from './components/WorkspacePanel/WorkspacePanel';
import SplitPane from './components/SplitPane/SplitPane';
import { useAppStore } from './store/appStore';
import { usePluginStore } from './store/pluginStore';
import restRecorderPlugin from './plugins/rest-recorder';
import requestAnalyzerPlugin from './plugins/request-analyzer';

const App: React.FC = () => {
  const webviewRef = useRef<WebViewPanelHandle>(null);
  const { splitPosition, setSplitPosition } = useAppStore();

  useEffect(() => {
    const { registerPlugin } = usePluginStore.getState();
    registerPlugin(restRecorderPlugin);
    registerPlugin(requestAnalyzerPlugin);
  }, []);

  const handleNavigate = useCallback((url: string) => {
    webviewRef.current?.navigate(url);
  }, []);

  const handleGoBack = useCallback(() => {
    webviewRef.current?.goBack();
  }, []);

  const handleGoForward = useCallback(() => {
    webviewRef.current?.goForward();
  }, []);

  const handleReload = useCallback(() => {
    webviewRef.current?.reload();
  }, []);

  return (
    <div className="app">
      <TitleBar
        onNavigate={handleNavigate}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        onReload={handleReload}
      />
      <div className="main-container">
        <SplitPane
          left={<WebViewPanel ref={webviewRef} />}
          right={<WorkspacePanel />}
          splitPosition={splitPosition}
          onSplitChange={setSplitPosition}
        />
      </div>
    </div>
  );
};

export default App;
