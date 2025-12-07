import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import * as ReactDOM from 'react-dom/client';
import React from 'react';

// Mock ReactDOM.createRoot
vi.mock('react-dom/client', () => ({
  default: {
    createRoot: vi.fn(() => ({
      render: vi.fn(),
    })),
  },
}));

// Mock App component
vi.mock('../../App', () => ({
  default: () => <div data-testid="app">App</div>,
}));

// Mock index.css
vi.mock('../index.css', () => ({}));

describe('main.tsx', () => {
  let mockRoot: any;
  let mockRender: any;

  beforeEach(() => {
    mockRender = vi.fn();
    mockRoot = {
      render: mockRender,
    };
    (ReactDOM.default.createRoot as any).mockReturnValue(mockRoot);
    
    // Reset DOM
    document.body.innerHTML = '';
    const rootElement = document.createElement('div');
    rootElement.id = 'root';
    document.body.appendChild(rootElement);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('creates root and renders App component', async () => {
    // Dynamically import main.tsx to trigger execution
    await import('../main');
    
    expect(ReactDOM.default.createRoot).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'root',
      })
    );
    
    expect(mockRender).toHaveBeenCalled();
    
    // Check that React.StrictMode is used
    const renderCall = mockRender.mock.calls[0][0];
    expect(renderCall.type).toBe(React.StrictMode);
  });
});

