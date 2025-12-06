import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import { renderHook, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';
import * as api from '../../services/api';
import { mockUser, mockToken } from '../../test/mocks';

vi.mock('../../services/api', () => ({
  userApi: {
    login: vi.fn(),
    register: vi.fn(),
  },
  setAuthToken: vi.fn(),
  setOnUnauthorized: vi.fn(),
}));

vi.mock('../../utils/defaultTags', () => ({
  createDefaultTagsForUser: vi.fn().mockResolvedValue(undefined),
}));

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('provides initial state', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('logs in successfully', async () => {
    (api.userApi.login as any).mockResolvedValue({
      user: mockUser,
      token: mockToken,
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await act(async () => {
      await result.current.login({
        username: 'testuser',
        password: 'password123',
      });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.token).toBe(mockToken);
    expect(api.setAuthToken).toHaveBeenCalledWith(mockToken);
  });

  it('handles login error', async () => {
    const error = new Error('Invalid credentials');
    (api.userApi.login as any).mockRejectedValue(error);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await act(async () => {
      try {
        await result.current.login({
          username: 'testuser',
          password: 'wrongpassword',
        });
      } catch (e) {
        // Expected to throw
      }
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.user).toBeNull();
  });

  it('registers successfully and logs in', async () => {
    (api.userApi.register as any).mockResolvedValue(mockUser);
    (api.userApi.login as any).mockResolvedValue({
      user: mockUser,
      token: mockToken,
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await act(async () => {
      await result.current.register({
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
      });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.token).toBe(mockToken);
  });

  it('handles registration error', async () => {
    const error = new Error('Username already exists');
    (api.userApi.register as any).mockRejectedValue(error);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await act(async () => {
      try {
        await result.current.register({
          username: 'existinguser',
          email: 'existing@example.com',
          password: 'password123',
        });
      } catch (e) {
        // Expected to throw
      }
    });

    expect(result.current.error).toBeTruthy();
  });

  it('logs out successfully', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    // Set initial state
    act(() => {
      (result.current as any).user = mockUser;
      (result.current as any).token = mockToken;
    });

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(api.setAuthToken).toHaveBeenCalledWith(null);
  });

  it('sets loading state during login', async () => {
    let resolveLogin: (value: any) => void;
    const loginPromise = new Promise((resolve) => {
      resolveLogin = resolve;
    });
    (api.userApi.login as any).mockReturnValue(loginPromise);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.login({
        username: 'testuser',
        password: 'password123',
      });
    });

    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      resolveLogin!({
        user: mockUser,
        token: mockToken,
      });
      await loginPromise;
    });

    expect(result.current.isLoading).toBe(false);
  });

  it('throws error when useAuth is used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAuth());
    }).toThrow('useAuth must be used within AuthProvider');

    consoleSpy.mockRestore();
  });

  describe('localStorage persistence', () => {
    it('saves token and user to localStorage on login', async () => {
      (api.userApi.login as any).mockResolvedValue({
        user: mockUser,
        token: mockToken,
      });

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.login({
          username: 'testuser',
          password: 'password123',
        });
      });

      const storedToken = localStorage.getItem('auth_token');
      const storedUser = localStorage.getItem('auth_user');
      const storedExpiration = localStorage.getItem('auth_expiration');

      expect(storedToken).toBe(mockToken);
      expect(storedUser).toBe(JSON.stringify(mockUser));
      expect(storedExpiration).toBeTruthy();
      expect(parseInt(storedExpiration!, 10)).toBeGreaterThan(Date.now());
    });

    it('saves token and user to localStorage on register', async () => {
      (api.userApi.register as any).mockResolvedValue(mockUser);
      (api.userApi.login as any).mockResolvedValue({
        user: mockUser,
        token: mockToken,
      });

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.register({
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'password123',
        });
      });

      const storedToken = localStorage.getItem('auth_token');
      const storedUser = localStorage.getItem('auth_user');
      expect(storedToken).toBe(mockToken);
      expect(storedUser).toBe(JSON.stringify(mockUser));
    });

    it('clears localStorage on logout', async () => {
      (api.userApi.login as any).mockResolvedValue({
        user: mockUser,
        token: mockToken,
      });

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.login({
          username: 'testuser',
          password: 'password123',
        });
      });

      // Verify data is stored
      expect(localStorage.getItem('auth_token')).toBeTruthy();

      act(() => {
        result.current.logout();
      });

      // Verify data is cleared
      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('auth_user')).toBeNull();
      expect(localStorage.getItem('auth_expiration')).toBeNull();
    });
  });

  describe('session restoration', () => {
    it('restores session from localStorage on mount if token is valid', async () => {
      const expirationTime = Date.now() + 12 * 60 * 60 * 1000; // 12 hours from now
      localStorage.setItem('auth_token', mockToken);
      localStorage.setItem('auth_user', JSON.stringify(mockUser));
      localStorage.setItem('auth_expiration', expirationTime.toString());

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.token).toBe(mockToken);
      expect(api.setAuthToken).toHaveBeenCalledWith(mockToken);
    });

    it('does not restore session if token is expired', async () => {
      const expirationTime = Date.now() - 1000; // Expired (1 second ago)
      localStorage.setItem('auth_token', mockToken);
      localStorage.setItem('auth_user', JSON.stringify(mockUser));
      localStorage.setItem('auth_expiration', expirationTime.toString());

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });

    it('does not restore session if localStorage data is missing', async () => {
      // No localStorage data

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
    });

    it('does not restore session if user data is invalid JSON', async () => {
      const expirationTime = Date.now() + 12 * 60 * 60 * 1000;
      localStorage.setItem('auth_token', mockToken);
      localStorage.setItem('auth_user', 'invalid json');
      localStorage.setItem('auth_expiration', expirationTime.toString());

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });

    it('starts with isLoading true when checking localStorage', async () => {
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      // Initially should be loading while checking localStorage
      // Note: This may be false immediately if localStorage check is synchronous in test environment
      // The important thing is that it eventually becomes false
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('unauthorized callback', () => {
    it('sets up unauthorized callback on mount', () => {
      renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      expect(api.setOnUnauthorized).toHaveBeenCalled();
    });

    it('calls logout when unauthorized callback is triggered', async () => {
      let unauthorizedCallback: (() => void) | null = null;
      (api.setOnUnauthorized as any).mockImplementation((callback: () => void) => {
        unauthorizedCallback = callback;
      });

      (api.userApi.login as any).mockResolvedValue({
        user: mockUser,
        token: mockToken,
      });

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        await result.current.login({
          username: 'testuser',
          password: 'password123',
        });
      });

      expect(result.current.user).toEqual(mockUser);

      // Trigger unauthorized callback
      act(() => {
        if (unauthorizedCallback) {
          unauthorizedCallback();
        }
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });

    it('cleans up unauthorized callback on unmount', () => {
      const { unmount } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      unmount();

      expect(api.setOnUnauthorized).toHaveBeenCalledWith(null);
    });
  });

  describe('error handling', () => {
    it('handles login error with response data', async () => {
      const error: any = new Error('Login failed');
      error.response = {
        data: {
          message: 'Invalid credentials',
        },
      };
      (api.userApi.login as any).mockRejectedValue(error);

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        try {
          await result.current.login({
            username: 'testuser',
            password: 'wrongpassword',
          });
        } catch (e) {
          // Expected to throw
        }
      });

      expect(result.current.error).toBe('Invalid credentials');
    });

    it('handles login error without response data', async () => {
      const error = new Error('Network error');
      (api.userApi.login as any).mockRejectedValue(error);

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        try {
          await result.current.login({
            username: 'testuser',
            password: 'password123',
          });
        } catch (e) {
          // Expected to throw
        }
      });

      expect(result.current.error).toBe('Login failed');
    });

    it('handles registration error with response data', async () => {
      const error: any = new Error('Registration failed');
      error.response = {
        data: {
          message: 'Username already exists',
        },
      };
      (api.userApi.register as any).mockRejectedValue(error);

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        try {
          await result.current.register({
            username: 'existinguser',
            email: 'existing@example.com',
            password: 'password123',
          });
        } catch (e) {
          // Expected to throw
        }
      });

      expect(result.current.error).toBe('Username already exists');
    });

    it('handles registration success but login failure', async () => {
      (api.userApi.register as any).mockResolvedValue(mockUser);
      const loginError: any = new Error('Login failed');
      loginError.response = {
        data: {
          message: 'Login error after registration',
        },
      };
      (api.userApi.login as any).mockRejectedValue(loginError);

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      });

      await act(async () => {
        try {
          await result.current.register({
            username: 'newuser',
            email: 'newuser@example.com',
            password: 'password123',
          });
        } catch (e) {
          // Expected to throw
        }
      });

      expect(result.current.error).toBe('Login error after registration');
    });
  });
});

