import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { User, AuthState, LoginCredentials } from '../types';
import { userApi, setAuthToken, setOnUnauthorized } from '../services/api';
import { createDefaultTagsForUser } from '../utils/defaultTags';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  register: (userData: { username: string; email: string; password: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Constants for localStorage keys and token expiration (12 hours)
const STORAGE_KEY_TOKEN = 'auth_token';
const STORAGE_KEY_USER = 'auth_user';
const STORAGE_KEY_EXPIRATION = 'auth_expiration';
const TOKEN_EXPIRATION_MS = 12 * 60 * 60 * 1000; // 12 hours in milliseconds

// Helper functions for localStorage
const saveAuthData = (token: string, user: User) => {
  const expirationTime = Date.now() + TOKEN_EXPIRATION_MS;
  localStorage.setItem(STORAGE_KEY_TOKEN, token);
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  localStorage.setItem(STORAGE_KEY_EXPIRATION, expirationTime.toString());
};

const loadAuthData = (): { token: string; user: User } | null => {
  const token = localStorage.getItem(STORAGE_KEY_TOKEN);
  const userStr = localStorage.getItem(STORAGE_KEY_USER);
  const expirationStr = localStorage.getItem(STORAGE_KEY_EXPIRATION);

  if (!token || !userStr || !expirationStr) {
    return null;
  }

  const expirationTime = parseInt(expirationStr, 10);
  const now = Date.now();

  // Check if token has expired (12 hours)
  if (now >= expirationTime) {
    clearAuthData();
    return null;
  }

  try {
    const user = JSON.parse(userStr) as User;
    return { token, user };
  } catch {
    clearAuthData();
    return null;
  }
};

const clearAuthData = () => {
  localStorage.removeItem(STORAGE_KEY_TOKEN);
  localStorage.removeItem(STORAGE_KEY_USER);
  localStorage.removeItem(STORAGE_KEY_EXPIRATION);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true, // Start with loading true to check localStorage
    error: null,
  });

  // Use ref to store logout function so it can be accessed in useEffect
  const logoutRef = useRef<(() => void) | null>(null);

  // Restore session from localStorage on mount
  useEffect(() => {
    const restoreSession = async () => {
      const authData = loadAuthData();
      if (authData) {
        // Token is still valid, restore session
        setAuthToken(authData.token);
        setState({
          user: authData.user,
          token: authData.token,
          isLoading: false,
          error: null,
        });
      } else {
        // No valid session found
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    restoreSession();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const data = await userApi.login(credentials);
      setAuthToken(data.token);
      saveAuthData(data.token, data.user);
      setState({ user: data.user, token: data.token, isLoading: false, error: null });
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.response?.data?.message || 'Login failed',
      }));
      throw error;
    }
  };

  const logout = () => {
    setAuthToken(null);
    clearAuthData();
    setState({ user: null, token: null, isLoading: false, error: null });
  };

  // Store logout in ref
  logoutRef.current = logout;

  // Set up unauthorized callback for API interceptor
  useEffect(() => {
    setOnUnauthorized(() => {
      // Clear auth data and state when API returns 401
      if (logoutRef.current) {
        logoutRef.current();
      }
    });

    // Cleanup on unmount
    return () => {
      setOnUnauthorized(null);
    };
  }, []);

  const register = async (userData: { username: string; email: string; password: string }) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      await userApi.register(userData);
      // After registration, automatically login
      try {
        const loginData = await userApi.login({ username: userData.username, password: userData.password });
        setAuthToken(loginData.token);
        saveAuthData(loginData.token, loginData.user);
        setState({ user: loginData.user, token: loginData.token, isLoading: false, error: null });
        // Create default tags for new user after successful login
        if (loginData.user) {
          await createDefaultTagsForUser(loginData.user.id);
        }
      } catch (loginError: any) {
        // Registration succeeded but login failed
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: loginError.response?.data?.message || 'Registration succeeded, but login failed. Please try logging in manually.',
        }));
        throw loginError;
      }
    } catch (error: any) {
      // Registration failed
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.response?.data?.message || 'Registration failed',
      }));
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
