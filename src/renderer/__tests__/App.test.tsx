import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';

// Mock webview tag for jsdom
jest.mock('../components/WebViewPanel/WebViewPanel', () => {
  const MockWebViewPanel = React.forwardRef((_props: any, _ref: any) => (
    <div data-testid="webview-panel">WebView Mock</div>
  ));
  MockWebViewPanel.displayName = 'MockWebViewPanel';
  return { __esModule: true, default: MockWebViewPanel };
});

describe('App', () => {
  it('renders the titlebar with address input', () => {
    render(<App />);
    expect(screen.getByPlaceholderText('Enter URL...')).toBeInTheDocument();
  });

  it('renders the workspace panel', () => {
    render(<App />);
    expect(screen.getByText('Workspace')).toBeInTheDocument();
  });

  it('renders the webview panel', () => {
    render(<App />);
    expect(screen.getByTestId('webview-panel')).toBeInTheDocument();
  });

  it('renders empty plugin state', () => {
    render(<App />);
    expect(screen.getByText('No plugins active')).toBeInTheDocument();
  });
});
