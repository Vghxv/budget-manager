import { describe, it, expect, vi, beforeEach } from 'vitest';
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
}));

vi.mock('../../utils/defaultTags', () => ({
  createDefaultTagsForUser: vi.fn().mockResolvedValue(undefined),
}));

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
});

