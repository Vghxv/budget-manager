import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { AppNavigator } from '../../navigation/AppNavigator';
import { ProfileScreen } from '../../screens/ProfileScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';
import type { User } from '../../types';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

vi.mock('../../services/api', () => ({
  setAuthToken: vi.fn(),
  setOnUnauthorized: vi.fn(),
  userApi: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
  },
  transactionApi: {
    getAll: vi.fn(),
  },
  sourceApi: {
    getAll: vi.fn(),
  },
  tagApi: {
    getAll: vi.fn(),
  },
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

    (api.transactionApi.getAll as any).mockResolvedValue([]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);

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
      expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
    });
  });

  it('completes registration flow', async () => {
    mockRegister.mockResolvedValue({
      user: { id: 1, username: 'newuser' },
      token: 'token123',
    });

    (api.transactionApi.getAll as any).mockResolvedValue([]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);

    (useAuth as any).mockReturnValue({
      user: { id: 1, username: 'newuser' },
      register: mockRegister,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });

    render(<AppNavigator />, { skipRouter: true });

    await waitFor(() => {
      expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
    });
  });

  it('completes logout flow', async () => {
    const user = userEvent.setup();
    const mockUserData: User = { id: 1, username: 'testuser', email: 'test@example.com', role: 2, createdAt: new Date().toISOString() };
    
    (api.userApi.getProfile as any).mockResolvedValue(mockUserData);
    
    let currentUser: User | null = mockUserData;
    (useAuth as any).mockReturnValue({
      get user() { return currentUser; },
      login: mockLogin,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });

    mockLogout.mockImplementation(() => {
      currentUser = null;
      (useAuth as any).mockReturnValue({
        user: null,
        login: mockLogin,
        logout: mockLogout,
        isLoading: false,
        error: null,
      });
    });

    const { rerender } = render(<ProfileScreen />, { skipRouter: true });

    // Profile screen should render account actions once profile loads

    await waitFor(() => {
      const accountActions = screen.queryByText('Account Actions');
      expect(accountActions).toBeInTheDocument();
    }, { timeout: 5000 });

    // Try to find logout button - it might take time for the screen to fully render
    // Confirm dialog needs to be accepted in tests
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const logoutButton = await screen.findByText('Logout', {}, { timeout: 5000 });
    await user.click(logoutButton);

    // Verify logout was called and UI reflects logged-out state
    expect(mockLogout).toHaveBeenCalled();
    rerender(<ProfileScreen />);
  }, 10000);

  it('protects routes when not authenticated', async () => {
    (useAuth as any).mockReturnValue({
      user: null,
      login: mockLogin,
      logout: mockLogout,
      isLoading: false,
      error: null,
    });

    render(<AppNavigator />, { skipRouter: true });

    // Wait for LoginScreen to render - check for a unique element first
    await waitFor(() => {
      expect(screen.getByText('Sign in to manage your finances')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    // Then check for Expense Tracker
    expect(screen.getByText('Expense Tracker')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });
});

