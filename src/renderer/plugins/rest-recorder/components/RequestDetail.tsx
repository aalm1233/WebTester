import React, { useState } from 'react';
import { CapturedEntry } from '../../../../shared/types';
import { useRecorderStore } from '../recorderStore';
import './RequestDetail.css';

type DetailTab = 'headers' | 'request' | 'response';

const RequestDetail: React.FC = () => {
  const { entries, selectedEntryId } = useRecorderStore();
  const [activeTab, setActiveTab] = useState<DetailTab>('headers');

  const entry = entries.find((e) => e.id === selectedEntryId);
  if (!entry) return null;

  return (
    <div className="request-detail">
      <div className="detail-header">
        <span className="detail-method">{entry.request.method}</span>
        <span className="detail-url" title={entry.request.url}>{entry.request.url}</span>
        <button
          className="detail-close"
          onClick={() => useRecorderStore.getState().setSelectedEntryId(null)}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="detail-tabs">
        {(['headers', 'request', 'response'] as DetailTab[]).map((tab) => (
          <button
            key={tab}
            className={`detail-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="detail-content">
        {activeTab === 'headers' && <HeadersView entry={entry} />}
        {activeTab === 'request' && <RequestBodyView entry={entry} />}
        {activeTab === 'response' && <ResponseView entry={entry} />}
      </div>
    </div>
  );
};

const HeadersView: React.FC<{ entry: CapturedEntry }> = ({ entry }) => (
  <div className="detail-section">
    <h4 className="detail-section-title">General</h4>
    <div className="detail-kv">
      <span className="kv-key">URL</span>
      <span className="kv-value">{entry.request.url}</span>
    </div>
    <div className="detail-kv">
      <span className="kv-key">Method</span>
      <span className="kv-value">{entry.request.method}</span>
    </div>
    <div className="detail-kv">
      <span className="kv-key">Status</span>
      <span className="kv-value">{entry.response.statusCode}</span>
    </div>
    <div className="detail-kv">
      <span className="kv-key">Duration</span>
      <span className="kv-value">{entry.duration}ms</span>
    </div>

    <h4 className="detail-section-title">Request Headers</h4>
    {Object.entries(entry.request.headers).map(([key, value]) => (
      <div className="detail-kv" key={key}>
        <span className="kv-key">{key}</span>
        <span className="kv-value">{value}</span>
      </div>
    ))}

    <h4 className="detail-section-title">Response Headers</h4>
    {Object.entries(entry.response.headers).map(([key, values]) => (
      <div className="detail-kv" key={key}>
        <span className="kv-key">{key}</span>
        <span className="kv-value">{Array.isArray(values) ? values.join(', ') : values}</span>
      </div>
    ))}
  </div>
);

const RequestBodyView: React.FC<{ entry: CapturedEntry }> = ({ entry }) => (
  <div className="detail-section">
    <h4 className="detail-section-title">Request Body</h4>
    {entry.request.body ? (
      <pre className="detail-code">{formatBody(entry.request.body)}</pre>
    ) : (
      <p className="detail-empty-text">No request body</p>
    )}
  </div>
);

const ResponseView: React.FC<{ entry: CapturedEntry }> = ({ entry }) => (
  <div className="detail-section">
    <h4 className="detail-section-title">Response</h4>
    <div className="detail-kv">
      <span className="kv-key">Status</span>
      <span className="kv-value">{entry.response.statusCode}</span>
    </div>
    <div className="detail-kv">
      <span className="kv-key">From Cache</span>
      <span className="kv-value">{entry.response.fromCache ? 'Yes' : 'No'}</span>
    </div>
  </div>
);

function formatBody(body: string): string {
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}

export default RequestDetail;
