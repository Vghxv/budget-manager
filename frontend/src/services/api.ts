import axios from 'axios';
import type { User, Category, Transaction, Source, LoginCredentials } from '../types';
import {
  validateCredentials,
  mockCategories,
  mockTransactions,
  mockSources,
  mockUsers,
  mockFavoriteCategories,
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

// Favorite Categories endpoints
export const favoriteApi = {
  getAll: async (userId: number) => {
    if (useMockData) {
      await mockDelay();
      const favoriteIds = mockFavoriteCategories[userId] || [];
      return mockCategories.filter(c => favoriteIds.includes(c.id));
    }
    const response = await api.get<Category[]>(`/users/${userId}/favorites`);
    return response.data;
  },
  
  add: async (userId: number, categoryId: number) => {
    if (useMockData) {
      await mockDelay();
      if (!mockFavoriteCategories[userId]) {
        mockFavoriteCategories[userId] = [];
      }
      if (!mockFavoriteCategories[userId].includes(categoryId)) {
        mockFavoriteCategories[userId].push(categoryId);
      }
      const category = mockCategories.find(c => c.id === categoryId);
      if (!category) {
        throw new Error('Category not found');
      }
      return category;
    }
    const response = await api.post<Category>(`/users/${userId}/favorites/${categoryId}`);
    return response.data;
  },
  
  remove: async (userId: number, categoryId: number) => {
    if (useMockData) {
      await mockDelay();
      if (mockFavoriteCategories[userId]) {
        mockFavoriteCategories[userId] = mockFavoriteCategories[userId].filter(
          id => id !== categoryId
        );
      }
      return;
    }
    await api.delete(`/users/${userId}/favorites/${categoryId}`);
  },
};

// Reports endpoints
export interface MonthlySpendingReport {
  categoryName: string;
  sourceName: string;
  totalAmount: number;
  transactionCount: number;
}

export interface SpendingBySource {
  sourceId: number;
  sourceName: string;
  totalAmount: number;
  transactionCount: number;
}

export interface SpendingTrend {
  month: string;
  totalAmount: number;
  sourceBreakdown: Array<{
    sourceId: number;
    sourceName: string;
    amount: number;
  }>;
}

export const reportsApi = {
  getMonthlySpending: async (userId: number, month: string) => {
    if (useMockData) {
      await mockDelay();
      const [year, monthNum] = month.split('-').map(Number);
      const startDate = new Date(year, monthNum - 1, 1);
      const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
      
      const monthTransactions = mockTransactions.filter(t => {
        if (t.userId !== userId || t.type !== 'EXPENSE') return false;
        const tDate = new Date(t.date);
        // Compare dates at midnight to avoid timezone issues
        const tDateOnly = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());
        const startDateOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
        const endDateOnly = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
        return tDateOnly >= startDateOnly && tDateOnly <= endDateOnly;
      });
      
      const report: Record<string, MonthlySpendingReport> = {};
      
      monthTransactions.forEach(t => {
        const category = mockCategories.find(c => c.id === t.categoryId);
        const source = mockSources.find(s => s.id === t.sourceId);
        const key = `${category?.name || 'Unknown'}_${source?.name || 'Unknown'}`;
        
        if (!report[key]) {
          report[key] = {
            categoryName: category?.name || 'Unknown',
            sourceName: source?.name || 'Unknown',
            totalAmount: 0,
            transactionCount: 0,
          };
        }
        
        report[key].totalAmount += t.amount;
        report[key].transactionCount += 1;
      });
      
      return Object.values(report).sort((a, b) => b.totalAmount - a.totalAmount);
    }
    const response = await api.get<MonthlySpendingReport[]>(
      `/reports/monthly-spending`,
      { params: { userId, month } }
    );
    return response.data;
  },
  
  getSpendingBySource: async (userId: number, month: string) => {
    if (useMockData) {
      await mockDelay();
      const [year, monthNum] = month.split('-').map(Number);
      const startDate = new Date(year, monthNum - 1, 1);
      const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
      
      const monthTransactions = mockTransactions.filter(t => {
        if (t.userId !== userId || t.type !== 'EXPENSE') return false;
        const tDate = new Date(t.date);
        // Compare dates at midnight to avoid timezone issues
        const tDateOnly = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());
        const startDateOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
        const endDateOnly = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
        return tDateOnly >= startDateOnly && tDateOnly <= endDateOnly;
      });
      
      const spending: Record<number, SpendingBySource> = {};
      
      monthTransactions.forEach(t => {
        const source = mockSources.find(s => s.id === t.sourceId);
        if (!source) return;
        
        if (!spending[source.id]) {
          spending[source.id] = {
            sourceId: source.id,
            sourceName: source.name,
            totalAmount: 0,
            transactionCount: 0,
          };
        }
        
        spending[source.id].totalAmount += t.amount;
        spending[source.id].transactionCount += 1;
      });
      
      return Object.values(spending).sort((a, b) => b.totalAmount - a.totalAmount);
    }
    const response = await api.get<SpendingBySource[]>(
      `/reports/spending-by-source`,
      { params: { userId, month } }
    );
    return response.data;
  },
  
  getSpendingTrends: async (userId: number, months: number = 6) => {
    if (useMockData) {
      await mockDelay();
      const trends: SpendingTrend[] = [];
      const now = new Date();
      
      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const startDate = new Date(date.getFullYear(), date.getMonth(), 1);
        const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
        
        const monthTransactions = mockTransactions.filter(t => {
          if (t.userId !== userId || t.type !== 'EXPENSE') return false;
          const tDate = new Date(t.date);
          // Compare dates at midnight to avoid timezone issues
          const tDateOnly = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());
          const startDateOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
          const endDateOnly = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
          return tDateOnly >= startDateOnly && tDateOnly <= endDateOnly;
        });
        
        const sourceBreakdown: Record<number, { sourceId: number; sourceName: string; amount: number }> = {};
        let totalAmount = 0;
        
        monthTransactions.forEach(t => {
          const source = mockSources.find(s => s.id === t.sourceId);
          if (!source) return;
          
          if (!sourceBreakdown[source.id]) {
            sourceBreakdown[source.id] = {
              sourceId: source.id,
              sourceName: source.name,
              amount: 0,
            };
          }
          
          sourceBreakdown[source.id].amount += t.amount;
          totalAmount += t.amount;
        });
        
        trends.push({
          month: monthStr,
          totalAmount,
          sourceBreakdown: Object.values(sourceBreakdown),
        });
      }
      
      return trends;
    }
    const response = await api.get<SpendingTrend[]>(
      `/statistics/spending-trends`,
      { params: { userId, months } }
    );
    return response.data;
  },
};

// Budget endpoints (deprecated - removed as this is an expense tracker, not a budgeting app)
// Budget planning features may be added in future versions if needed

export default api;
