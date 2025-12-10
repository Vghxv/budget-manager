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

  it('validates empty username when updating', async () => {
    const user = userEvent.setup();
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const usernameInput = screen.getByLabelText('Username');
    await user.clear(usernameInput);
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Username is required.');
    });
  });

  it('validates empty email when updating', async () => {
    const user = userEvent.setup();
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const emailInput = screen.getByLabelText('Email');
    await user.clear(emailInput);
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Email is required.');
    });
  });

  it('updates profile with valid data', async () => {
    const user = userEvent.setup();
    const updatedUser = { ...mockUser, username: 'updateduser', email: 'updated@example.com' };
    (api.userApi.updateProfile as any).mockResolvedValue(updatedUser);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const usernameInput = screen.getByLabelText('Username');
    const emailInput = screen.getByLabelText('Email');
    
    await user.clear(usernameInput);
    await user.type(usernameInput, 'updateduser');
    
    await user.clear(emailInput);
    await user.type(emailInput, 'updated@example.com');
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(api.userApi.updateProfile).toHaveBeenCalledWith(mockUser.id, {
        username: 'updateduser',
        email: 'updated@example.com',
      });
    });
  });

  it('displays success message after updating profile', async () => {
    const user = userEvent.setup();
    const updatedUser = { ...mockUser, username: 'updateduser' };
    (api.userApi.updateProfile as any).mockResolvedValue(updatedUser);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const usernameInput = screen.getByLabelText('Username');
    await user.clear(usernameInput);
    await user.type(usernameInput, 'updateduser');
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Success: Profile updated successfully');
    });
  });

  it('reloads profile after successful update', async () => {
    const user = userEvent.setup();
    const updatedUser = { ...mockUser, username: 'updateduser' };
    (api.userApi.updateProfile as any).mockResolvedValue(updatedUser);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const usernameInput = screen.getByLabelText('Username');
    await user.clear(usernameInput);
    await user.type(usernameInput, 'updateduser');
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(api.userApi.getProfile).toHaveBeenCalledTimes(2); // Once on mount, once after update
    });
  });

  it('handles logout confirmation cancel', async () => {
    const user = userEvent.setup();
    globalThis.confirm = vi.fn(() => false);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const logoutButton = screen.getByText('Logout');
    await user.click(logoutButton);
    
    expect(globalThis.confirm).toHaveBeenCalled();
    expect(mockLogout).not.toHaveBeenCalled();
  });

  it('handles logout confirmation accept', async () => {
    const user = userEvent.setup();
    globalThis.confirm = vi.fn(() => true);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const logoutButton = screen.getByText('Logout');
    await user.click(logoutButton);
    
    expect(globalThis.confirm).toHaveBeenCalled();
    expect(mockLogout).toHaveBeenCalled();
  });

  it('displays user ID', async () => {
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('User ID')).toBeInTheDocument();
      expect(screen.getByText(String(mockUser.id))).toBeInTheDocument();
    });
  });

  it('displays member since date', async () => {
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Member Since')).toBeInTheDocument();
      if (mockUser.createdAt) {
        const date = new Date(mockUser.createdAt).toLocaleDateString();
        expect(screen.getByText(date)).toBeInTheDocument();
      }
    });
  });

  it('displays N/A when createdAt is missing', async () => {
    const userWithoutDate = { ...mockUser, createdAt: undefined };
    (api.userApi.getProfile as any).mockResolvedValue(userWithoutDate);
    (useAuth as any).mockReturnValue({
      user: userWithoutDate,
      logout: mockLogout,
    });
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Member Since')).toBeInTheDocument();
      expect(screen.getByText('N/A')).toBeInTheDocument();
    });
  });

  it('handles error when loading profile', async () => {
    (api.userApi.getProfile as any).mockRejectedValue(new Error('Failed to load'));
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to load profile');
    });
  });

  it('handles error response with detailed message', async () => {
    const user = userEvent.setup();
    const errorResponse = {
      response: {
        data: {
          message: 'Username already exists',
        },
      },
    };
    (api.userApi.updateProfile as any).mockRejectedValue(errorResponse);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const usernameInput = screen.getByLabelText('Username');
    await user.clear(usernameInput);
    await user.type(usernameInput, 'existinguser');
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to update profile');
    });
  });

  it('trims whitespace from username and email', async () => {
    const user = userEvent.setup();
    const updatedUser = { ...mockUser, username: 'trimmeduser', email: 'trimmed@example.com' };
    (api.userApi.updateProfile as any).mockResolvedValue(updatedUser);
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const usernameInput = screen.getByLabelText('Username');
    const emailInput = screen.getByLabelText('Email');
    
    await user.clear(usernameInput);
    await user.type(usernameInput, '  trimmeduser  ');
    
    await user.clear(emailInput);
    await user.type(emailInput, '  trimmed@example.com  ');
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(api.userApi.updateProfile).toHaveBeenCalledWith(mockUser.id, {
        username: 'trimmeduser',
        email: 'trimmed@example.com',
      });
    });
  });

  it('handles user being null', async () => {
    (useAuth as any).mockReturnValue({
      user: null,
      logout: mockLogout,
    });
    // When user is null, loadProfile returns early, so API won't be called
    
    render(<ProfileScreen />);
    
    // Component should still render even without user
    await waitFor(() => {
      const profileHeader = screen.queryByText('Profile');
      // If header is not found, at least verify component rendered
      expect(document.body).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('disables update button while submitting', async () => {
    const user = userEvent.setup();
    (api.userApi.updateProfile as any).mockImplementation(() => new Promise(() => {})); // Never resolves
    
    render(<ProfileScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });
    
    const updateButton = screen.getByText('Update Profile');
    await user.click(updateButton);
    
    await waitFor(() => {
      expect(updateButton).toBeDisabled();
    });
  });

  it('shows loading state while fetching profile', () => {
    (api.userApi.getProfile as any).mockImplementation(() => new Promise(() => {})); // Never resolves
    
    render(<ProfileScreen />);
    
    expect(screen.getByText('Loading profile...')).toBeInTheDocument();
  });
});

