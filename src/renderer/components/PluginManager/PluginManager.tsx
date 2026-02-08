import React, { useMemo } from 'react';
import { usePluginStore } from '../../store/pluginStore';
import './PluginManager.css';

const PluginManager: React.FC = () => {
  const { plugins, activePluginId, setActivePlugin, enablePlugin, disablePlugin } = usePluginStore();

  const pluginList = useMemo(() => Array.from(plugins.entries()), [plugins]);
  const enabledPlugins = useMemo(
    () => pluginList.filter(([, entry]) => entry.enabled),
    [pluginList]
  );

  const activeEntry = activePluginId ? plugins.get(activePluginId) : null;
  const ActiveComponent = activeEntry?.enabled
    ? activeEntry.plugin.getComponent()
    : null;

  const eventBus = usePluginStore((s) => s.eventBus);
  const context = useMemo(() => ({ eventBus }), [eventBus]);

  return (
    <div className="plugin-manager">
      {/* Plugin tabs */}
      <div className="plugin-tabs">
        {enabledPlugins.map(([id, entry]) => (
          <button
            key={id}
            className={`plugin-tab ${activePluginId === id ? 'active' : ''}`}
            onClick={() => setActivePlugin(id)}
          >
            <span className="plugin-tab-name">{entry.plugin.manifest.name}</span>
          </button>
        ))}
        <div className="plugin-tabs-spacer" />
        <PluginListDropdown
          pluginList={pluginList}
          onEnable={enablePlugin}
          onDisable={disablePlugin}
        />
      </div>

      {/* Active plugin content */}
      <div className="plugin-content">
        {ActiveComponent ? (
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
              Click the <strong>+</strong> button to enable plugins
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

interface PluginListDropdownProps {
  pluginList: [string, { plugin: any; enabled: boolean }][];
  onEnable: (id: string) => void;
  onDisable: (id: string) => void;
}

const PluginListDropdown: React.FC<PluginListDropdownProps> = ({
  pluginList,
  onEnable,
  onDisable,
}) => {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="plugin-dropdown-wrapper">
      <button
        className="plugin-tab plugin-add-btn"
        onClick={() => setOpen(!open)}
        title="Manage plugins"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {open ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <path d="M12 5v14M5 12h14" />
          )}
        </svg>
      </button>
      {open && (
        <div className="plugin-dropdown">
          <div className="plugin-dropdown-header">Plugins</div>
          {pluginList.length === 0 ? (
            <div className="plugin-dropdown-empty">No plugins installed</div>
          ) : (
            pluginList.map(([id, entry]) => (
              <div key={id} className="plugin-dropdown-item">
                <div className="plugin-dropdown-info">
                  <span className="plugin-dropdown-name">{entry.plugin.manifest.name}</span>
                  <span className="plugin-dropdown-desc">{entry.plugin.manifest.description}</span>
                </div>
                <button
                  className={`plugin-toggle ${entry.enabled ? 'enabled' : ''}`}
                  onClick={() => {
                    entry.enabled ? onDisable(id) : onEnable(id);
                  }}
                >
                  <div className="plugin-toggle-knob" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default PluginManager;
