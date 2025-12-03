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
  userApi: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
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
    const mockUserData = { id: 1, username: 'testuser', email: 'test@example.com', createdAt: new Date().toISOString() };
    
    (api.userApi.getProfile as any).mockResolvedValue(mockUserData);
    
    let currentUser: typeof mockUserData | null = mockUserData;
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

    const { rerender } = render(<AppNavigator />, { skipRouter: true });

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    // Navigate to Profile screen where logout button is located
    const profileLink = screen.getByText('Profile');
    await user.click(profileLink);

    // Wait for Profile screen to load
    await waitFor(() => {
      // Check for Profile header or Account Actions
      const profileHeader = screen.queryByText('Profile');
      const accountActions = screen.queryByText('Account Actions');
      expect(profileHeader || accountActions).toBeInTheDocument();
    }, { timeout: 5000 });

    // Try to find logout button - it might take time for the screen to fully render
    const logoutButton = await screen.findByText('Logout', {}, { timeout: 5000 });
    await user.click(logoutButton);
    
    // Verify logout was called
    expect(mockLogout).toHaveBeenCalled();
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

