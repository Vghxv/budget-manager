import axios from 'axios';
import type { User, Category, Transaction, Source, LoginCredentials } from '../types';
import {
  validateCredentials,
  mockCategories,
  mockTransactions,
  mockSources,
  mockUsers,
  generateMockToken,
} from './mockData';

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

// Helper to check if we should use mock data
const useMockData = true; // Set to false to use real backend

// Simulate network delay for mock requests
const mockDelay = (ms: number = 300) =>
  new Promise(resolve => setTimeout(resolve, ms));

// User endpoints
export const userApi = {
  login: async (credentials: LoginCredentials) => {
    if (useMockData) {
      await mockDelay();
      const result = validateCredentials(credentials.username, credentials.password);
      if (!result) {
        throw new Error('Invalid credentials');
      }
      return result;
    }
    const response = await api.post<{ user: User; token: string }>('/auth/login', credentials);
    return response.data;
  },
  
  register: async (userData: { username: string; email: string; password: string }) => {
    if (useMockData) {
      await mockDelay();
      // For mock, we'll add the new user to our mock data
      const newId = Math.max(...Object.values(mockUsers).map(u => u.id)) + 1;
      const newUser = {
        id: newId,
        username: userData.username,
        email: userData.email,
        password: userData.password,
        createdAt: new Date().toISOString(),
      };
      mockUsers[userData.username] = newUser;
      const { password: _, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    }
    const response = await api.post<User>('/users', userData);
    return response.data;
  },
  
  getProfile: async (userId: number) => {
    if (useMockData) {
      await mockDelay();
      const user = Object.values(mockUsers).find(u => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    const response = await api.get<User>(`/users/${userId}`);
    return response.data;
  },
  
  updateProfile: async (userId: number, userData: Partial<User>) => {
    if (useMockData) {
      await mockDelay();
      const user = Object.values(mockUsers).find(u => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }
      Object.assign(user, userData);
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    const response = await api.put<User>(`/users/${userId}`, userData);
    return response.data;
  },
};

// Category endpoints
export const categoryApi = {
  getAll: async () => {
    if (useMockData) {
      await mockDelay();
      return [...mockCategories];
    }
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },
  
  getById: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      const category = mockCategories.find(c => c.id === id);
      if (!category) {
        throw new Error('Category not found');
      }
      return { ...category };
    }
    const response = await api.get<Category>(`/categories/${id}`);
    return response.data;
  },
  
  create: async (category: Omit<Category, 'id'>) => {
    if (useMockData) {
      await mockDelay();
      const newId = Math.max(...mockCategories.map(c => c.id), 0) + 1;
      const newCategory = { ...category, id: newId } as Category;
      mockCategories.push(newCategory);
      return newCategory;
    }
    const response = await api.post<Category>('/categories', category);
    return response.data;
  },
  
  update: async (id: number, category: Partial<Category>) => {
    if (useMockData) {
      await mockDelay();
      const index = mockCategories.findIndex(c => c.id === id);
      if (index === -1) {
        throw new Error('Category not found');
      }
      mockCategories[index] = { ...mockCategories[index], ...category };
      return mockCategories[index];
    }
    const response = await api.put<Category>(`/categories/${id}`, category);
    return response.data;
  },
  
  delete: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      const index = mockCategories.findIndex(c => c.id === id);
      if (index !== -1) {
        mockCategories.splice(index, 1);
      }
      return;
    }
    await api.delete(`/categories/${id}`);
  },
};

// Transaction endpoints
export const transactionApi = {
  getAll: async (userId: number, params?: { startDate?: string; endDate?: string; categoryId?: number }) => {
    if (useMockData) {
      await mockDelay();
      let filtered = mockTransactions.filter(t => t.userId === userId);
      
      if (params?.categoryId) {
        filtered = filtered.filter(t => t.categoryId === params.categoryId);
      }
      
      if (params?.startDate) {
        const startDate = new Date(params.startDate);
        filtered = filtered.filter(t => new Date(t.date) >= startDate);
      }
      
      if (params?.endDate) {
        const endDate = new Date(params.endDate);
        filtered = filtered.filter(t => new Date(t.date) <= endDate);
      }
      
      return filtered.map(t => ({ ...t }));
    }
    const response = await api.get<Transaction[]>('/transactions', { params: { userId, ...params } });
    return response.data;
  },
  
  getById: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      const transaction = mockTransactions.find(t => t.id === id);
      if (!transaction) {
        throw new Error('Transaction not found');
      }
      return { ...transaction };
    }
    const response = await api.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },
  
  create: async (transaction: Omit<Transaction, 'id'>) => {
    if (useMockData) {
      await mockDelay();
      const newId = Math.max(...mockTransactions.map(t => t.id), 0) + 1;
      const newTransaction = { ...transaction, id: newId } as Transaction;
      mockTransactions.push(newTransaction);
      return newTransaction;
    }
    const response = await api.post<Transaction>('/transactions', transaction);
    return response.data;
  },
  
  update: async (id: number, transaction: Partial<Transaction>) => {
    if (useMockData) {
      await mockDelay();
      const index = mockTransactions.findIndex(t => t.id === id);
      if (index === -1) {
        throw new Error('Transaction not found');
      }
      mockTransactions[index] = { ...mockTransactions[index], ...transaction };
      return mockTransactions[index];
    }
    const response = await api.put<Transaction>(`/transactions/${id}`, transaction);
    return response.data;
  },
  
  delete: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      const index = mockTransactions.findIndex(t => t.id === id);
      if (index !== -1) {
        mockTransactions.splice(index, 1);
      }
      return;
    }
    await api.delete(`/transactions/${id}`);
  },
};

// Source endpoints
export const sourceApi = {
  getAll: async (userId: number) => {
    if (useMockData) {
      await mockDelay();
      return mockSources.filter(s => s.userId === userId).map(s => ({ ...s }));
    }
    const response = await api.get<Source[]>('/sources', { params: { userId } });
    return response.data;
  },
  
  getById: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      const source = mockSources.find(s => s.id === id);
      if (!source) {
        throw new Error('Source not found');
      }
      return { ...source };
    }
    const response = await api.get<Source>(`/sources/${id}`);
    return response.data;
  },
  
  create: async (source: Omit<Source, 'id'>) => {
    if (useMockData) {
      await mockDelay();
      const newId = Math.max(...mockSources.map(s => s.id), 0) + 1;
      const newSource = { ...source, id: newId } as Source;
      mockSources.push(newSource);
      return newSource;
    }
    const response = await api.post<Source>('/sources', source);
    return response.data;
  },
  
  update: async (id: number, source: Partial<Source>) => {
    if (useMockData) {
      await mockDelay();
      const index = mockSources.findIndex(s => s.id === id);
      if (index === -1) {
        throw new Error('Source not found');
      }
      mockSources[index] = { ...mockSources[index], ...source };
      return mockSources[index];
    }
    const response = await api.put<Source>(`/sources/${id}`, source);
    return response.data;
  },
  
  delete: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      const index = mockSources.findIndex(s => s.id === id);
      if (index !== -1) {
        mockSources.splice(index, 1);
      }
      return;
    }
    await api.delete(`/sources/${id}`);
  },
};

// Budget endpoints (deprecated - kept for backward compatibility)
export const budgetApi = {
  getAll: async (userId: number) => {
    if (useMockData) {
      await mockDelay();
      return [];
    }
    const response = await api.get<any[]>('/budgets', { params: { userId } });
    return response.data;
  },
  
  getById: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      throw new Error('Budget not found');
    }
    const response = await api.get<any>(`/budgets/${id}`);
    return response.data;
  },
  
  create: async (budget: any) => {
    if (useMockData) {
      await mockDelay();
      throw new Error('Budgets not supported');
    }
    const response = await api.post<any>('/budgets', budget);
    return response.data;
  },
  
  update: async (id: number, budget: any) => {
    if (useMockData) {
      await mockDelay();
      throw new Error('Budgets not supported');
    }
    const response = await api.put<any>(`/budgets/${id}`, budget);
    return response.data;
  },
  
  delete: async (id: number) => {
    if (useMockData) {
      await mockDelay();
      return;
    }
    await api.delete(`/budgets/${id}`);
  },
};

export default api;
