import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, AuthState, LoginCredentials } from '../types';
import { userApi, setAuthToken } from '../services/api';
import { createDefaultTagsForUser } from '../utils/defaultTags';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  register: (userData: { username: string; email: string; password: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: false,
    error: null,
  });

  const login = async (credentials: LoginCredentials) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const data = await userApi.login(credentials);
      setAuthToken(data.token);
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
    setState({ user: null, token: null, isLoading: false, error: null });
  };

  const register = async (userData: { username: string; email: string; password: string }) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      await userApi.register(userData);
      // After registration, automatically login
      try {
        const loginData = await userApi.login({ username: userData.username, password: userData.password });
        setAuthToken(loginData.token);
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
