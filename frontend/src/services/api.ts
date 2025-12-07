import axios from 'axios';
import type { User, Tag, TagTemplate, Transaction, Source, LoginCredentials } from '../types';
import {
  validateCredentials,
  mockTags,
  mockTagTemplates,
  mockTransactions,
  mockSources,
  mockUsers,
  mockFavoriteTags,
  generateMockToken,
} from './mockData';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Set callback for handling unauthorized responses
export const setOnUnauthorized = (callback: (() => void) | null) => {
  onUnauthorized = callback;
};

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If we get a 401 Unauthorized, the token is invalid or expired
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

// Helper to check if we should use mock data
const useMockData = false; // Set to false to use real backend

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
        role: 2, // Default role is regular user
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

// Tag endpoints (user-scoped)
export const tagApi = {
  getAll: async (userId: number) => {
    if (useMockData) {
      await mockDelay();
      return mockTags.filter(t => t.userId === userId).map(t => ({ ...t }));
    }
    const response = await api.get<Tag[]>(`/users/${userId}/tags`);
    return response.data;
  },
  
  getById: async (userId: number, id: number) => {
    if (useMockData) {
      await mockDelay();
      const tag = mockTags.find(t => t.id === id && t.userId === userId);
      if (!tag) {
        throw new Error('Tag not found');
      }
      return { ...tag };
    }
    const response = await api.get<Tag>(`/users/${userId}/tags/${id}`);
    return response.data;
  },
  
  create: async (userId: number, tag: Omit<Tag, 'id' | 'userId'>) => {
    if (useMockData) {
      await mockDelay();
      const newId = Math.max(...mockTags.map(t => t.id), 0) + 1;
      const newTag = { ...tag, id: newId, userId, createdAt: new Date().toISOString() } as Tag;
      mockTags.push(newTag);
      return newTag;
    }
    const response = await api.post<Tag>(`/users/${userId}/tags`, tag);
    return response.data;
  },
  
  update: async (userId: number, id: number, tag: Partial<Tag>) => {
    if (useMockData) {
      await mockDelay();
      const index = mockTags.findIndex(t => t.id === id && t.userId === userId);
      if (index === -1) {
        throw new Error('Tag not found');
      }
      mockTags[index] = { ...mockTags[index], ...tag };
      return mockTags[index];
    }
    const response = await api.put<Tag>(`/users/${userId}/tags/${id}`, tag);
    return response.data;
  },
  
  delete: async (userId: number, id: number) => {
    if (useMockData) {
      await mockDelay();
      const index = mockTags.findIndex(t => t.id === id && t.userId === userId);
      if (index !== -1) {
        mockTags.splice(index, 1);
      }
      return;
    }
    await api.delete(`/users/${userId}/tags/${id}`);
  },
};

// Tag Template endpoints
export const tagTemplateApi = {
  getAll: async () => {
    if (useMockData) {
      await mockDelay();
      return [...mockTagTemplates];
    }
    const response = await api.get<TagTemplate[]>('/tag-templates');
    return response.data;
  },
  
  getByType: async (type: 'EXPENSE' | 'INCOME') => {
    if (useMockData) {
      await mockDelay();
      return mockTagTemplates.filter(t => t.type === type);
    }
    const response = await api.get<TagTemplate[]>('/tag-templates', { params: { type } });
    return response.data;
  },
};

// Transaction endpoints
export const transactionApi = {
  getAll: async (userId: number, params?: { startDate?: string; endDate?: string; tagIds?: number[] }) => {
    if (useMockData) {
      await mockDelay();
      let filtered = mockTransactions.filter(t => t.userId === userId);
      
      if (params?.tagIds && params.tagIds.length > 0) {
        filtered = filtered.filter(t => 
          params.tagIds!.some(tagId => t.tagIds.includes(tagId))
        );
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
    const response = await api.get<Transaction[]>('/transactions', { params });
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
  
  create: async (transaction: Omit<Transaction, 'id' | 'userId'>) => {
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
  // Note: userId parameter is only used for mock data.
  // Real backend gets user from JWT token via @CurrentUser annotation.
  getAll: async (userId: number) => {
    if (useMockData) {
      await mockDelay();
      return mockSources.filter(s => s.userId === userId).map(s => ({ ...s }));
    }
    // Backend extracts userId from JWT token, so we don't pass it
    const response = await api.get<Source[]>('/sources');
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
  
  // Note: userId parameter is only used for mock data.
  // Real backend gets user from JWT token via @CurrentUser annotation.
  create: async (userId: number, source: Omit<Source, 'id' | 'userId' | 'createdAt'>) => {
    if (useMockData) {
      await mockDelay();
      const newId = Math.max(...mockSources.map(s => s.id), 0) + 1;
      const newSource = { ...source, id: newId, userId, createdAt: new Date().toISOString() } as Source;
      mockSources.push(newSource);
      return newSource;
    }
    // Backend extracts userId from JWT token, so we don't pass it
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

// Favorite Tags endpoints
export const favoriteApi = {
  getAll: async (userId: number) => {
    if (useMockData) {
      await mockDelay();
      const favoriteIds = mockFavoriteTags[userId] || [];
      return mockTags.filter(t => t.userId === userId && favoriteIds.includes(t.id));
    }
    const response = await api.get<Tag[]>(`/users/${userId}/favorites`);
    return response.data;
  },
  
  add: async (userId: number, tagId: number) => {
    if (useMockData) {
      await mockDelay();
      if (!mockFavoriteTags[userId]) {
        mockFavoriteTags[userId] = [];
      }
      if (!mockFavoriteTags[userId].includes(tagId)) {
        mockFavoriteTags[userId].push(tagId);
      }
      const tag = mockTags.find(t => t.id === tagId && t.userId === userId);
      if (!tag) {
        throw new Error('Tag not found');
      }
      return tag;
    }
    const response = await api.post<Tag>(`/users/${userId}/favorites/${tagId}`);
    return response.data;
  },
  
  remove: async (userId: number, tagId: number) => {
    if (useMockData) {
      await mockDelay();
      if (mockFavoriteTags[userId]) {
        mockFavoriteTags[userId] = mockFavoriteTags[userId].filter(
          id => id !== tagId
        );
      }
      return;
    }
    await api.delete(`/users/${userId}/favorites/${tagId}`);
  },
};

// Reports endpoints
export interface MonthlySpendingReport {
  tagNames: string[];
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
  // Note: userId parameter is only used for mock data.
  // Real backend gets user from JWT token via @CurrentUser annotation.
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
        const source = mockSources.find(s => s.id === t.sourceId);
        const sourceName = source?.name || 'Unknown';
        
        // Skip transactions with no tags
        if (!t.tagIds || t.tagIds.length === 0) return;
        
        // Handle multi-tag transactions - divide amount and count equally among tags
        const amountPerTag = t.amount / t.tagIds.length;
        const countPerTag = 1 / t.tagIds.length;
        
        t.tagIds.forEach(tagId => {
          const tag = mockTags.find(tg => tg.id === tagId && tg.userId === userId);
          if (!tag) return;
          
          const tagNames = [tag.name];
          const key = `${tagNames.join(',')}_${sourceName}`;
          
          if (!report[key]) {
            report[key] = {
              tagNames,
              sourceName,
              totalAmount: 0,
              transactionCount: 0,
            };
          }
          
          report[key].totalAmount += amountPerTag;
          report[key].transactionCount += countPerTag;
        });
      });
      
      return Object.values(report).sort((a, b) => b.totalAmount - a.totalAmount);
    }
    // Backend extracts userId from JWT token, so we don't pass it
    const response = await api.get<MonthlySpendingReport[]>(
      `/reports/monthly-spending`,
      { params: { month } }
    );
    return response.data;
  },
  
  // Note: userId parameter is only used for mock data.
  // Real backend gets user from JWT token via @CurrentUser annotation.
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
    // Backend extracts userId from JWT token, so we don't pass it
    const response = await api.get<SpendingBySource[]>(
      `/reports/spending-by-source`,
      { params: { month } }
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
      { params: { months } }
    );
    return response.data;
  },
};

// Admin endpoints
export const adminApi = {
  // Users
  getAllUsers: async () => {
    const response = await api.get<User[]>('/admin/users');
    return response.data;
  },
  
  getUserById: async (id: number) => {
    const response = await api.get<User>(`/admin/users/${id}`);
    return response.data;
  },
  
  updateUser: async (id: number, userData: Partial<User>) => {
    const response = await api.put<User>(`/admin/users/${id}`, userData);
    return response.data;
  },
  
  updateUserRole: async (id: number, role: number) => {
    const response = await api.put<User>(`/admin/users/${id}/role`, role);
    return response.data;
  },
  
  deleteUser: async (id: number) => {
    await api.delete(`/admin/users/${id}`);
  },
  
  // Tags
  getAllTags: async () => {
    const response = await api.get<Tag[]>('/admin/tags');
    return response.data;
  },
  
  getTagById: async (id: number) => {
    const response = await api.get<Tag>(`/admin/tags/${id}`);
    return response.data;
  },
  
  updateTag: async (id: number, tagData: Partial<Tag>) => {
    const response = await api.put<Tag>(`/admin/tags/${id}`, tagData);
    return response.data;
  },
  
  deleteTag: async (id: number) => {
    await api.delete(`/admin/tags/${id}`);
  },
  
  // Sources
  getAllSources: async () => {
    const response = await api.get<Source[]>('/admin/sources');
    return response.data;
  },
  
  getSourceById: async (id: number) => {
    const response = await api.get<Source>(`/admin/sources/${id}`);
    return response.data;
  },
  
  updateSource: async (id: number, sourceData: Partial<Source>) => {
    const response = await api.put<Source>(`/admin/sources/${id}`, sourceData);
    return response.data;
  },
  
  deleteSource: async (id: number) => {
    await api.delete(`/admin/sources/${id}`);
  },
  
  // Transactions
  getAllTransactions: async () => {
    const response = await api.get<Transaction[]>('/admin/transactions');
    return response.data;
  },
  
  getTransactionById: async (id: number) => {
    const response = await api.get<Transaction>(`/admin/transactions/${id}`);
    return response.data;
  },
  
  updateTransaction: async (id: number, transactionData: Partial<Transaction>) => {
    const response = await api.put<Transaction>(`/admin/transactions/${id}`, transactionData);
    return response.data;
  },
  
  deleteTransaction: async (id: number) => {
    await api.delete(`/admin/transactions/${id}`);
  },
};

// Budget endpoints (deprecated - removed as this is an expense tracker, not a budgeting app)
// Budget planning features may be added in future versions if needed

export default api;
