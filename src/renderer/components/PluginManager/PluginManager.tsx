import React, { useMemo, useState } from 'react';
import { usePluginStore, PluginEntry } from '../../store/pluginStore';
import './PluginManager.css';

const MANAGE_TAB_ID = '__manage__';

const PluginManager: React.FC = () => {
  const { plugins, activePluginId, setActivePlugin, enablePlugin, disablePlugin } = usePluginStore();

  const pluginList = useMemo(() => Array.from(plugins.entries()), [plugins]);
  const enabledPlugins = useMemo(
    () => pluginList.filter(([, entry]) => entry.enabled),
    [pluginList]
  );

  const [currentTab, setCurrentTab] = useState<string>(MANAGE_TAB_ID);

  const handleTabClick = (id: string) => {
    setCurrentTab(id);
    if (id !== MANAGE_TAB_ID) {
      setActivePlugin(id);
    }
  };

  const handleEnable = (id: string) => {
    enablePlugin(id);
    setCurrentTab(id);
    setActivePlugin(id);
  };

  const activeEntry = currentTab !== MANAGE_TAB_ID && currentTab ? plugins.get(currentTab) : null;
  const ActiveComponent = activeEntry?.enabled
    ? activeEntry.plugin.getComponent()
    : null;

  const eventBus = usePluginStore((s) => s.eventBus);
  const context = useMemo(() => ({ eventBus }), [eventBus]);

  const isManageTab = currentTab === MANAGE_TAB_ID;

  return (
    <div className="plugin-manager">
      {/* Tab bar */}
      <div className="plugin-tabs">
        {enabledPlugins.map(([id, entry]) => (
          <button
            key={id}
            className={`plugin-tab ${currentTab === id ? 'active' : ''}`}
            onClick={() => handleTabClick(id)}
          >
            <span className="plugin-tab-name">{entry.plugin.manifest.name}</span>
          </button>
        ))}
        <div className="plugin-tabs-spacer" />
        <button
          className={`plugin-tab plugin-tab-manage ${isManageTab ? 'active' : ''}`}
          onClick={() => handleTabClick(MANAGE_TAB_ID)}
          title="Manage plugins"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          <span className="plugin-tab-name">Plugins</span>
        </button>
      </div>

      {/* Content */}
      <div className="plugin-content">
        {isManageTab ? (
          <PluginManagePage
            pluginList={pluginList}
            onEnable={handleEnable}
            onDisable={disablePlugin}
          />
        ) : ActiveComponent ? (
          <ActiveComponent context={context} />
        ) : (
          <div className="plugin-empty">
            <div className="plugin-empty-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <p className="plugin-empty-text">No plugins active</p>
            <p className="plugin-empty-hint">
              Go to <strong>Plugins</strong> tab to enable plugins
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Plugin Management Page ── */

interface PluginManagePageProps {
  pluginList: [string, PluginEntry][];
  onEnable: (id: string) => void;
  onDisable: (id: string) => void;
}

const PluginManagePage: React.FC<PluginManagePageProps> = ({
  pluginList,
  onEnable,
  onDisable,
}) => {
  const [filter, setFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [installing, setInstalling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const installExternalPlugin = usePluginStore((s) => s.installExternalPlugin);
  const uninstallExternalPlugin = usePluginStore((s) => s.uninstallExternalPlugin);

  const filtered = useMemo(() => {
    if (filter === 'enabled') return pluginList.filter(([, e]) => e.enabled);
    if (filter === 'disabled') return pluginList.filter(([, e]) => !e.enabled);
    return pluginList;
  }, [pluginList, filter]);

  const handleInstall = async () => {
    setInstalling(true);
    setError(null);
    try {
      await installExternalPlugin();
    } catch (err: any) {
      setError(err?.message || 'Install failed');
    } finally {
      setInstalling(false);
    }
  };

  const handleUninstall = async (id: string, name: string) => {
    if (!confirm(`Uninstall plugin "${name}"? This will remove the plugin files.`)) return;
    try {
      await uninstallExternalPlugin(id);
    } catch (err: any) {
      setError(err?.message || 'Uninstall failed');
    }
  };

  return (
    <div className="pm-page">
      {/* Header */}
      <div className="pm-header">
        <div className="pm-header-left">
          <h2 className="pm-title">Plugin Manager</h2>
          <span className="pm-count">{pluginList.length} plugins</span>
        </div>
        <div className="pm-header-right">
          <div className="pm-filters">
            {(['all', 'enabled', 'disabled'] as const).map((f) => (
              <button
                key={f}
                className={`pm-filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All' : f === 'enabled' ? 'Enabled' : 'Disabled'}
              </button>
            ))}
          </div>
          <button
            className="pm-install-btn"
            onClick={handleInstall}
            disabled={installing}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {installing ? 'Installing...' : 'Install Plugin'}
          </button>
        </div>
      </div>

      {error && (
        <div className="pm-error">
          <span>{error}</span>
          <button className="pm-error-close" onClick={() => setError(null)}>x</button>
        </div>
      )}

      {/* Plugin list */}
      <div className="pm-list">
        {filtered.length === 0 ? (
          <div className="pm-empty">No plugins found</div>
        ) : (
          filtered.map(([id, entry]) => (
            <PluginCard
              key={id}
              id={id}
              name={entry.plugin.manifest.name}
              version={entry.plugin.manifest.version}
              description={entry.plugin.manifest.description}
              enabled={entry.enabled}
              builtin={entry.builtin}
              onEnable={() => onEnable(id)}
              onDisable={() => onDisable(id)}
              onUninstall={() => handleUninstall(id, entry.plugin.manifest.name)}
            />
          ))
        )}
      </div>
    </div>
  );
};

interface PluginCardProps {
  id: string;
  name: string;
  version: string;
  description: string;
  enabled: boolean;
  builtin: boolean;
  onEnable: () => void;
  onDisable: () => void;
  onUninstall: () => void;
}

const PluginCard: React.FC<PluginCardProps> = ({
  name,
  version,
  description,
  enabled,
  builtin,
  onEnable,
  onDisable,
  onUninstall,
}) => {
  return (
    <div className={`pm-card ${enabled ? 'pm-card-enabled' : ''}`}>
      <div className="pm-card-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <div className="pm-card-body">
        <div className="pm-card-header">
          <span className="pm-card-name">{name}</span>
          <span className="pm-card-version">v{version}</span>
          {builtin && <span className="pm-card-badge">Built-in</span>}
        </div>
        <p className="pm-card-desc">{description}</p>
      </div>
      <div className="pm-card-actions">
        <button
          className={`pm-card-btn ${enabled ? 'pm-card-btn-active' : ''}`}
          onClick={enabled ? onDisable : onEnable}
        >
          {enabled ? 'Disable' : 'Enable'}
        </button>
        {!builtin && (
          <button
            className="pm-card-btn pm-card-btn-uninstall"
            onClick={onUninstall}
          >
            Uninstall
          </button>
        )}
      </div>
    </div>
  );
};

export default PluginManager;