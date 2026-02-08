import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';

describe('App', () => {
  it('renders the application title', () => {
    render(<App />);
    expect(screen.getByText('Web Tester')).toBeInTheDocument();
  });

  it('renders left and right panels', () => {
    render(<App />);
    expect(screen.getByText('WebView Browser Panel')).toBeInTheDocument();
    expect(screen.getByText('Plugin Workspace')).toBeInTheDocument();
  });
});
