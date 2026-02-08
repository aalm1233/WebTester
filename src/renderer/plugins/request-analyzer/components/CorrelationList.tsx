import React from 'react';
import { useAnalyzerStore } from '../analyzerStore';
import { ParameterCorrelation } from '../analysisEngine';
import { CapturedEntry } from '../../../../shared/types';
import './CorrelationList.css';

function formatUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.pathname;
  } catch {
    return url;
  }
}

const CorrelationList: React.FC = () => {
  const { result, entries, selectedCorrelationIndex, setSelectedCorrelationIndex } = useAnalyzerStore();

  if (!result) return null;

  const entryMap = new Map(entries.map((e) => [e.id, e]));

  if (result.correlations.length === 0) {
    return (
      <div className="correlation-empty">
        <p>No parameter correlations found</p>
        <p className="correlation-empty-hint">
          Correlations are detected when a response value appears in a subsequent request
        </p>
      </div>
    );
  }

  return (
    <div className="correlation-list">
      <div className="correlation-header">
        <span className="cl-count">{result.correlations.length} correlations found</span>
      </div>
      <div className="correlation-body">
        {result.correlations.map((corr, index) => (
          <CorrelationRow
            key={index}
            correlation={corr}
            sourceEntry={entryMap.get(corr.sourceRequestId)}
            targetEntry={entryMap.get(corr.targetRequestId)}
            isSelected={selectedCorrelationIndex === index}
            onClick={() => setSelectedCorrelationIndex(
              selectedCorrelationIndex === index ? null : index
            )}
          />
        ))}
      </div>
    </div>
  );
};

interface CorrelationRowProps {
  correlation: ParameterCorrelation;
  sourceEntry?: CapturedEntry;
  targetEntry?: CapturedEntry;
  isSelected: boolean;
  onClick: () => void;
}

const CorrelationRow: React.FC<CorrelationRowProps> = ({
  correlation, sourceEntry, targetEntry, isSelected, onClick,
}) => {
  return (
    <div className={`correlation-row ${isSelected ? 'selected' : ''}`} onClick={onClick}>
      <div className="corr-flow">
        <div className="corr-source">
          <span className="corr-method">{sourceEntry?.request.method}</span>
          <span className="corr-url">{sourceEntry ? formatUrl(sourceEntry.request.url) : '?'}</span>
        </div>
        <div className="corr-arrow">
          <svg width="20" height="12" viewBox="0 0 20 12">
            <path d="M0 6h16M12 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
        <div className="corr-target">
          <span className="corr-method">{targetEntry?.request.method}</span>
          <span className="corr-url">{targetEntry ? formatUrl(targetEntry.request.url) : '?'}</span>
        </div>
      </div>
      {isSelected && (
        <div className="corr-detail">
          <div className="corr-detail-row">
            <span className="corr-label">Source</span>
            <code className="corr-path">{correlation.sourcePath}</code>
          </div>
          <div className="corr-detail-row">
            <span className="corr-label">Target</span>
            <code className="corr-path">{correlation.targetPath}</code>
          </div>
          <div className="corr-detail-row">
            <span className="corr-label">Value</span>
            <code className="corr-value">{correlation.value}</code>
          </div>
        </div>
      )}
    </div>
  );
};

export default CorrelationList;
