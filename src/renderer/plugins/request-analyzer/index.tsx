import React, { useEffect, useState, useCallback } from 'react';
import { Plugin, PluginContext } from '../../../shared/plugins/pluginAPI';
import { CapturedEntry } from '../../../shared/types';
import { useAnalyzerStore } from './analyzerStore';
import CorrelationList from './components/CorrelationList';
import CallChainView from './components/CallChainView';
import './RequestAnalyzer.css';

type AnalyzerTab = 'correlations' | 'chains';

const RequestAnalyzerComponent: React.FC<{ context: PluginContext }> = ({ context }) => {
  const { entries, result, isAnalyzing, runAnalysis, addEntry, clearEntries } = useAnalyzerStore();
  const [activeTab, setActiveTab] = useState<AnalyzerTab>('correlations');

  useEffect(() => {
    const handleCapture = (entry: CapturedEntry) => {
      addEntry(entry);
    };
    const handleClear = () => {
      clearEntries();
    };

    context.eventBus.on('rest-recorder:request-captured', handleCapture);
    context.eventBus.on('rest-recorder:entries-cleared', handleClear);

    return () => {
      context.eventBus.off('rest-recorder:request-captured', handleCapture);
      context.eventBus.off('rest-recorder:entries-cleared', handleClear);
    };
  }, [context.eventBus, addEntry, clearEntries]);

  const handleAnalyze = useCallback(() => {
    runAnalysis();
  }, [runAnalysis]);

  return (
    <div className="request-analyzer">
      <div className="analyzer-toolbar">
        <button
          className="analyzer-btn primary"
          onClick={handleAnalyze}
          disabled={entries.length === 0 || isAnalyzing}
        >
          {isAnalyzing ? (
            <>Analyzing...</>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              Analyze
            </>
          )}
        </button>
        <span className="analyzer-info">
          {entries.length} requests collected
        </span>
      </div>

      {result ? (
        <>
          <div className="analyzer-summary">
            <div className="summary-card">
              <span className="summary-value">{result.summary.totalRequests}</span>
              <span className="summary-label">Requests</span>
            </div>
            <div className="summary-card">
              <span className="summary-value">{result.summary.totalCorrelations}</span>
              <span className="summary-label">Correlations</span>
            </div>
            <div className="summary-card">
              <span className="summary-value">{result.summary.chainDepth}</span>
              <span className="summary-label">Max Depth</span>
            </div>
          </div>

          <div className="analyzer-tabs">
            <button
              className={`analyzer-tab ${activeTab === 'correlations' ? 'active' : ''}`}
              onClick={() => setActiveTab('correlations')}
            >
              Correlations
            </button>
            <button
              className={`analyzer-tab ${activeTab === 'chains' ? 'active' : ''}`}
              onClick={() => setActiveTab('chains')}
            >
              Call Chains
            </button>
          </div>

          <div className="analyzer-content">
            {activeTab === 'correlations' && <CorrelationList />}
            {activeTab === 'chains' && <CallChainView />}
          </div>
        </>
      ) : (
        <div className="analyzer-empty">
          <div className="analyzer-empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <p className="analyzer-empty-text">
            {entries.length === 0 ? 'No data to analyze' : 'Ready to analyze'}
          </p>
          <p className="analyzer-empty-hint">
            {entries.length === 0
              ? 'Enable the REST Recorder and capture some requests first'
              : 'Click "Analyze" to find parameter correlations and call chains'}
          </p>
        </div>
      )}
    </div>
  );
};

const requestAnalyzerPlugin: Plugin = {
  manifest: {
    id: 'request-analyzer',
    name: 'Request Analyzer',
    version: '1.0.0',
    description: 'Analyze parameter correlations and call chains',
  },
  activate: (context) => {
    context.eventBus.emit('plugin:activated', 'request-analyzer');
  },
  deactivate: () => {
    useAnalyzerStore.getState().clearEntries();
  },
  getComponent: () => RequestAnalyzerComponent,
};

export default requestAnalyzerPlugin;
