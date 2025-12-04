import type { User, Tag, TagTemplate, Transaction, Source } from '../types';

export const mockUser: User = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  role: 2, // Regular user role
  createdAt: new Date(2025, 0, 1).toISOString(),
};

export const mockTag: Tag = {
  id: 1,
  userId: 1,
  name: 'Groceries',
  type: 'EXPENSE',
  color: '#f97316',
  icon: '🛒',
  createdAt: new Date(2025, 0, 1).toISOString(),
};

export const mockTagTemplate: TagTemplate = {
  id: 1,
  name: 'Groceries',
  type: 'EXPENSE',
  color: '#f97316',
  icon: '🛒',
  description: 'Food and household items',
};

export const mockSource: Source = {
  id: 1,
  userId: 1,
  name: 'Bank Debit Card',
  icon: '🏦',
  color: '#3b82f6',
  createdAt: new Date(2025, 0, 1).toISOString(),
};

export const mockTransaction: Transaction = {
  id: 1,
  userId: 1,
  tagIds: [1],
  sourceId: 1,
  amount: 85.5,
  title: 'Weekly grocery shopping',
  description: 'Purchased fresh produce',
  date: new Date(2025, 10, 23).toISOString(),
  type: 'EXPENSE',
};

export const mockToken = 'mock_token_1_1234567890';

