import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PluginManager from '../components/PluginManager/PluginManager';
import { usePluginStore } from '../store/pluginStore';
import { Plugin, PluginContext } from '../../shared/plugins/pluginAPI';

function createMockPlugin(id: string, name: string): Plugin {
  const MockComponent: React.FC<{ context: PluginContext }> = () => (
    <div data-testid={`plugin-${id}`}>{name} Content</div>
  );
  return {
    manifest: { id, name, version: '1.0.0', description: `${name} plugin` },
    activate: jest.fn(),
    deactivate: jest.fn(),
    getComponent: () => MockComponent,
  };
}

describe('PluginManager', () => {
  beforeEach(() => {
    // Reset store
    const store = usePluginStore.getState();
    store.plugins.forEach((_, id) => store.unregisterPlugin(id));
    store.setActivePlugin(null);
  });

  it('shows empty state when no plugins are enabled', () => {
    render(<PluginManager />);
    expect(screen.getByText('No plugins active')).toBeInTheDocument();
  });

  it('shows plugin in dropdown after registration', () => {
    const plugin = createMockPlugin('test-1', 'Test Plugin');
    usePluginStore.getState().registerPlugin(plugin);

    render(<PluginManager />);
    // Open dropdown
    fireEvent.click(screen.getByTitle('Manage plugins'));
    expect(screen.getByText('Test Plugin')).toBeInTheDocument();
  });

  it('enables plugin and shows its content', () => {
    const plugin = createMockPlugin('test-1', 'Test Plugin');
    const store = usePluginStore.getState();
    store.registerPlugin(plugin);
    store.enablePlugin('test-1');

    render(<PluginManager />);
    expect(screen.getByTestId('plugin-test-1')).toBeInTheDocument();
    expect(screen.getByText('Test Plugin Content')).toBeInTheDocument();
  });

  it('calls activate when enabling and deactivate when disabling', () => {
    const plugin = createMockPlugin('test-1', 'Test Plugin');
    const store = usePluginStore.getState();
    store.registerPlugin(plugin);

    store.enablePlugin('test-1');
    expect(plugin.activate).toHaveBeenCalled();

    store.disablePlugin('test-1');
    expect(plugin.deactivate).toHaveBeenCalled();
  });
});
