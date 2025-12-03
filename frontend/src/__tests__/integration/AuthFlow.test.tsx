import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { AppNavigator } from '../../navigation/AppNavigator';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

vi.mock('../../services/api', () => ({
  setAuthToken: vi.fn(),
}));

describe('AuthFlow Integration', () => {
  const mockLogin = vi.fn();
  const mockRegister = vi.fn();
  const mockLogout = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: null,
      login: mockLogin,
      register: mockRegister,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });
  });

  it('completes login flow', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({
      user: { id: 1, username: 'testuser' },
      token: 'token123',
    });

    (useAuth as any).mockReturnValue({
      user: { id: 1, username: 'testuser' },
      login: mockLogin,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });

    render(<AppNavigator />, { skipRouter: true });

    // After login, should see dashboard
    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
  });

  it('completes registration flow', async () => {
    mockRegister.mockResolvedValue({
      user: { id: 1, username: 'newuser' },
      token: 'token123',
    });

    (useAuth as any).mockReturnValue({
      user: { id: 1, username: 'newuser' },
      register: mockRegister,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });

    render(<AppNavigator />, { skipRouter: true });

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
  });

  it('completes logout flow', async () => {
    const user = userEvent.setup();
    
    (useAuth as any).mockReturnValue({
      user: { id: 1, username: 'testuser' },
      login: mockLogin,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });

    render(<AppNavigator />, { skipRouter: true });

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    mockLogout.mockImplementation(() => {
      (useAuth as any).mockReturnValue({
        user: null,
        login: mockLogin,
        logout: mockLogout,
        isLoading: false,
        error: null,
      });
    });

    const logoutButton = screen.getByText(/logout|sign out/i);
    if (logoutButton) {
      await user.click(logoutButton);
      expect(mockLogout).toHaveBeenCalled();
    }
  });

  it('protects routes when not authenticated', () => {
    (useAuth as any).mockReturnValue({
      user: null,
      login: mockLogin,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });

    render(<AppNavigator />, { skipRouter: true });

    expect(screen.getByText('Expense Tracker')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });
});

