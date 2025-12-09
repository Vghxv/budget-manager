import { describe, it, expect, vi } from 'vitest';
import { render } from '../src/test/utils';
import App from '../App';

vi.mock('../src/context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="auth-provider">{children}</div>,
}));

vi.mock('../src/navigation/AppNavigator', () => ({
  AppNavigator: () => <div data-testid="app-navigator">AppNavigator</div>,
}));

vi.mock('../src/components/ErrorBoundary', () => ({
  ErrorBoundary: ({ children }: { children: React.ReactNode }) => <div data-testid="error-boundary">{children}</div>,
}));

describe('App', () => {
  it('renders ErrorBoundary, AuthProvider, and AppNavigator', () => {
    const { container } = render(<App />);
    
    expect(container.querySelector('[data-testid="error-boundary"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="auth-provider"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="app-navigator"]')).toBeInTheDocument();
  });
});

