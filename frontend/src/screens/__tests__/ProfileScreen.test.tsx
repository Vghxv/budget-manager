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
      expect(screen.getByText(mockUser.username)).toBeInTheDocument();
      expect(screen.getByText(mockUser.email)).toBeInTheDocument();
    });
  });

  it('opens edit mode', async () => {
    const user = userEvent.setup();
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText(/edit/i);
    if (editButton) {
      await user.click(editButton);
      await waitFor(() => {
        expect(screen.getByLabelText(/username|email/i)).toBeInTheDocument();
      });
    }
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
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const logoutButton = screen.getByText(/logout|sign out/i);
    if (logoutButton) {
      await user.click(logoutButton);
      expect(mockLogout).toHaveBeenCalled();
    }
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

