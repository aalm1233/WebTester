import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import SplitPane from '../components/SplitPane/SplitPane';

describe('SplitPane', () => {
  it('renders left and right content', () => {
    render(
      <SplitPane
        left={<div>Left Content</div>}
        right={<div>Right Content</div>}
        splitPosition={50}
        onSplitChange={() => {}}
      />
    );
    expect(screen.getByText('Left Content')).toBeInTheDocument();
    expect(screen.getByText('Right Content')).toBeInTheDocument();
  });

  it('applies correct split position widths', () => {
    const { container } = render(
      <SplitPane
        left={<div>Left</div>}
        right={<div>Right</div>}
        splitPosition={60}
        onSplitChange={() => {}}
      />
    );
    const leftPane = container.querySelector('.split-pane-left') as HTMLElement;
    const rightPane = container.querySelector('.split-pane-right') as HTMLElement;
    expect(leftPane.style.width).toBe('60%');
    expect(rightPane.style.width).toBe('40%');
  });

  it('renders the divider', () => {
    const { container } = render(
      <SplitPane
        left={<div>Left</div>}
        right={<div>Right</div>}
        splitPosition={50}
        onSplitChange={() => {}}
      />
    );
    expect(container.querySelector('.split-pane-divider')).toBeInTheDocument();
  });
});
