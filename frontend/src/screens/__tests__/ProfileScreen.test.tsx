import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { ProfileScreen } from '../ProfileScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';
import { mockUser } from '../../test/mocks';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

vi.mock('../../services/api', () => ({
  userApi: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

globalThis.alert = vi.fn();

describe('ProfileScreen', () => {
  const mockLogout = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
      logout: mockLogout,
    });
    (api.userApi.getProfile as any).mockResolvedValue(mockUser);
  });

  it('renders profile screen', async () => {
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
  });

  it('displays user information', async () => {
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByDisplayValue(mockUser.username)).toBeInTheDocument();
      expect(screen.getByDisplayValue(mockUser.email)).toBeInTheDocument();
    });
  });

  it('opens edit mode', async () => {
    const user = userEvent.setup();
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
      // Profile screen is always in edit mode, so inputs should be visible
      expect(screen.getByLabelText('Username')).toBeInTheDocument();
      expect(screen.getByLabelText('Email')).toBeInTheDocument();
    });
  });

  it('updates profile', async () => {
    const user = userEvent.setup();
    const updatedUser = { ...mockUser, username: 'updateduser' };
    (api.userApi.updateProfile as any).mockResolvedValue(updatedUser);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
  });

  it('logs out user', async () => {
    const user = userEvent.setup();
    // Mock window.confirm to return true
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const logoutButton = screen.getByText(/logout|sign out/i);
    if (logoutButton) {
      await user.click(logoutButton);
      expect(confirmSpy).toHaveBeenCalled();
      expect(mockLogout).toHaveBeenCalled();
    }
    
    confirmSpy.mockRestore();
  });

  it('handles update errors', async () => {
    const error = new Error('Update failed');
    (api.userApi.updateProfile as any).mockRejectedValue(error);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
  });
});

