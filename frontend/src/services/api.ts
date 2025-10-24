import axios from 'axios';
import type { User, Category, Transaction, Budget, LoginCredentials } from '../types';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// User endpoints
export const userApi = {
  login: async (credentials: LoginCredentials) => {
    const response = await api.post<{ user: User; token: string }>('/auth/login', credentials);
    return response.data;
  },
  
  register: async (userData: { username: string; email: string; password: string }) => {
    const response = await api.post<User>('/users', userData);
    return response.data;
  },
  
  getProfile: async (userId: number) => {
    const response = await api.get<User>(`/users/${userId}`);
    return response.data;
  },
  
  updateProfile: async (userId: number, userData: Partial<User>) => {
    const response = await api.put<User>(`/users/${userId}`, userData);
    return response.data;
  },
};

// Category endpoints
export const categoryApi = {
  getAll: async () => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },
  
  getById: async (id: number) => {
    const response = await api.get<Category>(`/categories/${id}`);
    return response.data;
  },
  
  create: async (category: Omit<Category, 'id'>) => {
    const response = await api.post<Category>('/categories', category);
    return response.data;
  },
  
  update: async (id: number, category: Partial<Category>) => {
    const response = await api.put<Category>(`/categories/${id}`, category);
    return response.data;
  },
  
  delete: async (id: number) => {
    await api.delete(`/categories/${id}`);
  },
};

// Transaction endpoints
export const transactionApi = {
  getAll: async (userId: number, params?: { startDate?: string; endDate?: string; categoryId?: number }) => {
    const response = await api.get<Transaction[]>('/transactions', { params: { userId, ...params } });
    return response.data;
  },
  
  getById: async (id: number) => {
    const response = await api.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },
  
  create: async (transaction: Omit<Transaction, 'id'>) => {
    const response = await api.post<Transaction>('/transactions', transaction);
    return response.data;
  },
  
  update: async (id: number, transaction: Partial<Transaction>) => {
    const response = await api.put<Transaction>(`/transactions/${id}`, transaction);
    return response.data;
  },
  
  delete: async (id: number) => {
    await api.delete(`/transactions/${id}`);
  },
};

// Budget endpoints
export const budgetApi = {
  getAll: async (userId: number) => {
    const response = await api.get<Budget[]>('/budgets', { params: { userId } });
    return response.data;
  },
  
  getById: async (id: number) => {
    const response = await api.get<Budget>(`/budgets/${id}`);
    return response.data;
  },
  
  create: async (budget: Omit<Budget, 'id'>) => {
    const response = await api.post<Budget>('/budgets', budget);
    return response.data;
  },
  
  update: async (id: number, budget: Partial<Budget>) => {
    const response = await api.put<Budget>(`/budgets/${id}`, budget);
    return response.data;
  },
  
  delete: async (id: number) => {
    await api.delete(`/budgets/${id}`);
  },
};

export default api;
