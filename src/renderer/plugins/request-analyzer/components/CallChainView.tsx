import React, { useState } from 'react';
import { useAnalyzerStore } from '../analyzerStore';
import { CallChainNode } from '../analysisEngine';
import './CallChainView.css';

function formatUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.pathname;
  } catch {
    return url;
  }
}

const CallChainView: React.FC = () => {
  const { result } = useAnalyzerStore();

  if (!result) return null;

  if (result.callChains.length === 0) {
    return (
      <div className="chain-empty">
        <p>No call chains detected</p>
      </div>
    );
  }

  return (
    <div className="call-chain-view">
      <div className="chain-header">
        <span className="chain-count">
          {result.callChains.length} root chain(s), max depth: {result.summary.chainDepth}
        </span>
      </div>
      <div className="chain-body">
        {result.callChains.map((chain, index) => (
          <ChainTree key={index} node={chain} depth={0} />
        ))}
      </div>
    </div>
  );
};

interface ChainTreeProps {
  node: CallChainNode;
  depth: number;
}

const ChainTree: React.FC<ChainTreeProps> = ({ node, depth }) => {
  const [expanded, setExpanded] = useState(depth < 3);
  const hasChildren = node.children.length > 0;

  return (
    <div className="chain-node" style={{ marginLeft: depth * 20 }}>
      <div className="chain-node-header" onClick={() => hasChildren && setExpanded(!expanded)}>
        {hasChildren && (
          <span className={`chain-expand ${expanded ? 'open' : ''}`}>
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M3 2l4 3-4 3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
        )}
        {!hasChildren && <span className="chain-leaf" />}
        <span className="chain-method">{node.entry.request.method}</span>
        <span className="chain-status">{node.entry.response.statusCode}</span>
        <span className="chain-url" title={node.entry.request.url}>
          {formatUrl(node.entry.request.url)}
        </span>
        <span className="chain-duration">{node.entry.duration}ms</span>
      </div>

      {node.correlations.length > 0 && expanded && (
        <div className="chain-correlations">
          {node.correlations.map((corr, i) => (
            <div key={i} className="chain-corr-item">
              <span className="chain-corr-path">{corr.sourcePath}</span>
              <span className="chain-corr-arrow">&rarr;</span>
              <span className="chain-corr-path">{corr.targetPath}</span>
            </div>
          ))}
        </div>
      )}

      {expanded && hasChildren && (
        <div className="chain-children">
          {node.children.map((child, index) => (
            <ChainTree key={index} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CallChainView;
