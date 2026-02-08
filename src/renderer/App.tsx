import React from 'react';

const App: React.FC = () => {
  return (
    <div className="app">
      <div className="titlebar">
        <span className="titlebar-title">Web Tester</span>
      </div>
      <div className="main-container">
        <div className="panel-left">
          <p style={{ color: '#888', textAlign: 'center', marginTop: '40%' }}>
            WebView Browser Panel
          </p>
        </div>
        <div className="panel-right">
          <p style={{ color: '#888', textAlign: 'center', marginTop: '40%' }}>
            Plugin Workspace
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
