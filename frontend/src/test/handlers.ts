import { http, HttpResponse } from 'msw';
import type { User, Tag, TagTemplate, Transaction, Source } from '../types';

const API_BASE_URL = 'http://localhost:8080/api';

// Initial state for resetting between tests
const initialUsers: (User & { password: string })[] = [
  {
    id: 1,
    username: 'developer',
    email: 'developer@expensetracker.local',
    password: 'developer123',
    role: 1, // Developer role
    createdAt: new Date(2025, 0, 1).toISOString(),
  },
];

const initialTags: Tag[] = [
  {
    id: 1,
    userId: 1,
    name: 'Groceries',
    type: 'EXPENSE',
    color: '#f97316',
    icon: '🛒',
    createdAt: new Date(2025, 0, 1).toISOString(),
  },
  {
    id: 2,
    userId: 1,
    name: 'Dining Out',
    type: 'EXPENSE',
    color: '#ec4899',
    icon: '🍽️',
    createdAt: new Date(2025, 0, 1).toISOString(),
  },
];

const initialTransactions: Transaction[] = [
  {
    id: 1,
    userId: 1,
    tagIds: [1],
    sourceId: 1,
    amount: 85.5,
    title: 'Weekly grocery shopping',
    description: 'Purchased fresh produce',
    date: new Date(2025, 10, 23).toISOString(),
    type: 'EXPENSE',
  },
];

const initialSources: Source[] = [
  {
    id: 1,
    userId: 1,
    name: 'Bank Debit Card',
    icon: '🏦',
    color: '#3b82f6',
    createdAt: new Date(2025, 0, 1).toISOString(),
  },
];

const initialFavoriteTags: Record<number, number[]> = {
  1: [1, 2],
};

// In-memory data stores for testing
let users: (User & { password: string })[] = [...initialUsers];
let tags: Tag[] = [...initialTags];
let transactions: Transaction[] = [...initialTransactions];
let sources: Source[] = [...initialSources];
let favoriteTags: Record<number, number[]> = { ...initialFavoriteTags };

// Export function to reset all data stores to initial state
export const resetHandlers = () => {
  users = initialUsers.map(u => ({ ...u }));
  tags = initialTags.map(t => ({ ...t }));
  transactions = initialTransactions.map(t => ({ ...t }));
  sources = initialSources.map(s => ({ ...s }));
  favoriteTags = { ...initialFavoriteTags };
};

const tagTemplates: TagTemplate[] = [
  {
    id: 1,
    name: 'Groceries',
    type: 'EXPENSE',
    color: '#f97316',
    icon: '🛒',
    description: 'Food and household items',
  },
  {
    id: 2,
    name: 'Dining Out',
    type: 'EXPENSE',
    color: '#ec4899',
    icon: '🍽️',
    description: 'Restaurants and cafes',
  },
];

// Helper to generate token
const generateToken = (userId: number): string => {
  return `mock_token_${userId}_${Date.now()}`;
};

// Helper to get user from token
const getUserFromToken = (authHeader: string | null): number | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.replace('Bearer ', '');
  const match = token.match(/mock_token_(\d+)_/);
  return match ? parseInt(match[1], 10) : null;
};

export const handlers = [
  // Auth endpoints
  http.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
    const body = await request.json() as { username: string; password: string };
    const user = users.find(u => u.username === body.username && u.password === body.password);
    
    if (!user) {
      return HttpResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    }
    
    const { password: _, ...userWithoutPassword } = user;
    return HttpResponse.json({
      user: userWithoutPassword,
      token: generateToken(user.id),
    });
  }),

  // User endpoints
  http.post(`${API_BASE_URL}/users`, async ({ request }) => {
    const body = await request.json() as { username: string; email: string; password: string };
    
    if (users.some(u => u.username === body.username)) {
      return HttpResponse.json(
        { message: 'Username already exists' },
        { status: 400 }
      );
    }
    
    if (users.some(u => u.email === body.email)) {
      return HttpResponse.json(
        { message: 'Email already exists' },
        { status: 400 }
      );
    }
    
    const newUser: User & { password: string } = {
      id: Math.max(...users.map(u => u.id), 0) + 1,
      username: body.username,
      email: body.email,
      password: body.password,
      role: 2, // Default role is regular user
      createdAt: new Date().toISOString(),
    };
    
    users.push(newUser);
    const { password: _, ...userWithoutPassword } = newUser;
    return HttpResponse.json(userWithoutPassword, { status: 201 });
  }),

  http.get(`${API_BASE_URL}/users/:userId`, ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    const user = users.find(u => u.id === userId);
    if (!user) {
      return HttpResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }
    
    const { password: _, ...userWithoutPassword } = user;
    return HttpResponse.json(userWithoutPassword);
  }),

  http.put(`${API_BASE_URL}/users/:userId`, async ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    const body = await request.json() as Partial<User>;
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return HttpResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }
    
    users[userIndex] = { ...users[userIndex], ...body };
    const { password: _, ...userWithoutPassword } = users[userIndex];
    return HttpResponse.json(userWithoutPassword);
  }),

  // Tag endpoints
  http.get(`${API_BASE_URL}/users/:userId/tags`, ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    const userTags = tags.filter(t => t.userId === userId);
    return HttpResponse.json(userTags);
  }),

  http.post(`${API_BASE_URL}/users/:userId/tags`, async ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    const body = await request.json() as Omit<Tag, 'id' | 'userId' | 'createdAt'>;
    const newTag: Tag = {
      ...body,
      id: Math.max(...tags.map(t => t.id), 0) + 1,
      userId,
      createdAt: new Date().toISOString(),
    };
    
    tags.push(newTag);
    return HttpResponse.json(newTag, { status: 201 });
  }),

  http.put(`${API_BASE_URL}/users/:userId/tags/:tagId`, async ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const tagId = parseInt(params.tagId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    const body = await request.json() as Partial<Tag>;
    const tagIndex = tags.findIndex(t => t.id === tagId && t.userId === userId);
    
    if (tagIndex === -1) {
      return HttpResponse.json(
        { message: 'Tag not found' },
        { status: 404 }
      );
    }
    
    tags[tagIndex] = { ...tags[tagIndex], ...body };
    return HttpResponse.json(tags[tagIndex]);
  }),

  http.delete(`${API_BASE_URL}/users/:userId/tags/:tagId`, ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const tagId = parseInt(params.tagId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    const tagIndex = tags.findIndex(t => t.id === tagId && t.userId === userId);
    if (tagIndex !== -1) {
      tags.splice(tagIndex, 1);
    }
    return HttpResponse.json({}, { status: 204 });
  }),

  // Tag Template endpoints
  http.get(`${API_BASE_URL}/tag-templates`, ({ request }) => {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    
    if (type) {
      const filtered = tagTemplates.filter(t => t.type === type);
      return HttpResponse.json(filtered);
    }
    
    return HttpResponse.json(tagTemplates);
  }),

  // Transaction endpoints
  http.get(`${API_BASE_URL}/transactions`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    const tagIds = url.searchParams.get('tagIds');
    
    let filtered = transactions.filter(t => t.userId === userId);
    
    if (tagIds) {
      const tagIdArray = tagIds.split(',').map(id => parseInt(id, 10));
      filtered = filtered.filter(t => 
        tagIdArray.some(tagId => t.tagIds.includes(tagId))
      );
    }
    
    if (startDate) {
      const start = new Date(startDate);
      filtered = filtered.filter(t => new Date(t.date) >= start);
    }
    
    if (endDate) {
      const end = new Date(endDate);
      filtered = filtered.filter(t => new Date(t.date) <= end);
    }
    
    return HttpResponse.json(filtered);
  }),

  http.post(`${API_BASE_URL}/transactions`, async ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const body = await request.json() as Omit<Transaction, 'id' | 'userId'>;
    const newTransaction: Transaction = {
      ...body,
      id: Math.max(...transactions.map(t => t.id), 0) + 1,
      userId,
    };
    
    transactions.push(newTransaction);
    return HttpResponse.json(newTransaction, { status: 201 });
  }),

  http.put(`${API_BASE_URL}/transactions/:id`, async ({ params, request }) => {
    const id = parseInt(params.id as string, 10);
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const body = await request.json() as Partial<Transaction>;
    const transactionIndex = transactions.findIndex(t => t.id === id && t.userId === userId);
    
    if (transactionIndex === -1) {
      return HttpResponse.json(
        { message: 'Transaction not found' },
        { status: 404 }
      );
    }
    
    transactions[transactionIndex] = { ...transactions[transactionIndex], ...body };
    return HttpResponse.json(transactions[transactionIndex]);
  }),

  http.delete(`${API_BASE_URL}/transactions/:id`, ({ params, request }) => {
    const id = parseInt(params.id as string, 10);
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const transactionIndex = transactions.findIndex(t => t.id === id && t.userId === userId);
    if (transactionIndex !== -1) {
      transactions.splice(transactionIndex, 1);
    }
    return HttpResponse.json({}, { status: 204 });
  }),

  // Source endpoints
  http.get(`${API_BASE_URL}/sources`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const userSources = sources.filter(s => s.userId === userId);
    return HttpResponse.json(userSources);
  }),

  http.post(`${API_BASE_URL}/sources`, async ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const body = await request.json() as Omit<Source, 'id' | 'userId' | 'createdAt'>;
    const newSource: Source = {
      ...body,
      id: Math.max(...sources.map(s => s.id), 0) + 1,
      userId,
      createdAt: new Date().toISOString(),
    };
    
    sources.push(newSource);
    return HttpResponse.json(newSource, { status: 201 });
  }),

  http.put(`${API_BASE_URL}/sources/:id`, async ({ params, request }) => {
    const id = parseInt(params.id as string, 10);
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const body = await request.json() as Partial<Source>;
    const sourceIndex = sources.findIndex(s => s.id === id && s.userId === userId);
    
    if (sourceIndex === -1) {
      return HttpResponse.json(
        { message: 'Source not found' },
        { status: 404 }
      );
    }
    
    sources[sourceIndex] = { ...sources[sourceIndex], ...body };
    return HttpResponse.json(sources[sourceIndex]);
  }),

  http.delete(`${API_BASE_URL}/sources/:id`, ({ params, request }) => {
    const id = parseInt(params.id as string, 10);
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const sourceIndex = sources.findIndex(s => s.id === id && s.userId === userId);
    if (sourceIndex !== -1) {
      sources.splice(sourceIndex, 1);
    }
    return HttpResponse.json({}, { status: 204 });
  }),

  // Favorite Tags endpoints
  http.get(`${API_BASE_URL}/users/:userId/favorites`, ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    const favoriteIds = favoriteTags[userId] || [];
    const favoriteTagsList = tags.filter(t => t.userId === userId && favoriteIds.includes(t.id));
    return HttpResponse.json(favoriteTagsList);
  }),

  http.post(`${API_BASE_URL}/users/:userId/favorites/:tagId`, ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const tagId = parseInt(params.tagId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    if (!favoriteTags[userId]) {
      favoriteTags[userId] = [];
    }
    
    if (!favoriteTags[userId].includes(tagId)) {
      favoriteTags[userId].push(tagId);
    }
    
    const tag = tags.find(t => t.id === tagId && t.userId === userId);
    if (!tag) {
      return HttpResponse.json(
        { message: 'Tag not found' },
        { status: 404 }
      );
    }
    
    return HttpResponse.json(tag, { status: 201 });
  }),

  http.delete(`${API_BASE_URL}/users/:userId/favorites/:tagId`, ({ params, request }) => {
    const userId = parseInt(params.userId as string, 10);
    const tagId = parseInt(params.tagId as string, 10);
    const authHeader = request.headers.get('Authorization');
    const tokenUserId = getUserFromToken(authHeader);
    
    if (tokenUserId !== userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    if (favoriteTags[userId]) {
      favoriteTags[userId] = favoriteTags[userId].filter(id => id !== tagId);
    }
    
    return HttpResponse.json({}, { status: 204 });
  }),

  // Reports endpoints
  http.get(`${API_BASE_URL}/reports/monthly-spending`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const url = new URL(request.url);
    const month = url.searchParams.get('month');
    
    if (!month) {
      return HttpResponse.json(
        { message: 'Month parameter is required' },
        { status: 400 }
      );
    }
    
    // Simplified report for testing
    return HttpResponse.json([
      {
        tagNames: ['Groceries'],
        sourceName: 'Bank Debit Card',
        totalAmount: 85.5,
        transactionCount: 1,
      },
    ]);
  }),

  http.get(`${API_BASE_URL}/reports/spending-by-source`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const url = new URL(request.url);
    const month = url.searchParams.get('month');
    
    if (!month) {
      return HttpResponse.json(
        { message: 'Month parameter is required' },
        { status: 400 }
      );
    }
    
    // Simplified report for testing
    return HttpResponse.json([
      {
        sourceId: 1,
        sourceName: 'Bank Debit Card',
        totalAmount: 85.5,
        transactionCount: 1,
      },
    ]);
  }),

  // Statistics endpoints
  http.get(`${API_BASE_URL}/statistics/spending-trends`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const userId = getUserFromToken(authHeader);
    
    if (!userId) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Simplified trends for testing
    return HttpResponse.json([
      {
        month: '2025-11',
        totalAmount: 85.5,
        sourceBreakdown: [
          {
            sourceId: 1,
            sourceName: 'Bank Debit Card',
            amount: 85.5,
          },
        ],
      },
    ]);
  }),
];

