import type { User, Category, Transaction, Budget } from '../types';

// Developer account for testing
export const DEVELOPER_ACCOUNT = {
  username: 'developer',
  password: 'developer123',
  email: 'developer@budgetmanager.local',
};

// Mock user data
export const mockUsers: Record<string, User & { password: string; email: string }> = {
  developer: {
    id: 1,
    username: 'developer',
    email: 'developer@budgetmanager.local',
    password: 'developer123',
    createdAt: new Date(2024, 0, 1).toISOString(),
  },
};

// Mock categories
export const mockCategories: Category[] = [
  // Expense categories
  {
    id: 1,
    name: 'Groceries',
    type: 'EXPENSE',
    color: '#f97316',
    icon: '🛒',
  },
  {
    id: 2,
    name: 'Dining Out',
    type: 'EXPENSE',
    color: '#ec4899',
    icon: '🍽️',
  },
  {
    id: 3,
    name: 'Transportation',
    type: 'EXPENSE',
    color: '#06b6d4',
    icon: '🚗',
  },
  {
    id: 4,
    name: 'Utilities',
    type: 'EXPENSE',
    color: '#8b5cf6',
    icon: '💡',
  },
  {
    id: 5,
    name: 'Entertainment',
    type: 'EXPENSE',
    color: '#6366f1',
    icon: '🎬',
  },
  {
    id: 6,
    name: 'Shopping',
    type: 'EXPENSE',
    color: '#d946ef',
    icon: '🛍️',
  },
  {
    id: 7,
    name: 'Healthcare',
    type: 'EXPENSE',
    color: '#ef4444',
    icon: '⚕️',
  },
  // Income categories
  {
    id: 8,
    name: 'Salary',
    type: 'INCOME',
    color: '#22c55e',
    icon: '💼',
  },
  {
    id: 9,
    name: 'Freelance',
    type: 'INCOME',
    color: '#84cc16',
    icon: '💻',
  },
  {
    id: 10,
    name: 'Investment',
    type: 'INCOME',
    color: '#14b8a6',
    icon: '📈',
  },
];

// Mock transactions
export const mockTransactions: Transaction[] = [
  {
    id: 1,
    userId: 1,
    categoryId: 1,
    amount: 85.5,
    description: 'Weekly grocery shopping',
    date: new Date(2024, 9, 23).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 2,
    userId: 1,
    categoryId: 2,
    amount: 45.0,
    description: 'Dinner with friends',
    date: new Date(2024, 9, 22).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 3,
    userId: 1,
    categoryId: 3,
    amount: 50.0,
    description: 'Gas for car',
    date: new Date(2024, 9, 21).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 4,
    userId: 1,
    categoryId: 8,
    amount: 5000.0,
    description: 'Monthly salary',
    date: new Date(2024, 9, 20).toISOString(),
    type: 'INCOME',
  },
  {
    id: 5,
    userId: 1,
    categoryId: 4,
    amount: 150.0,
    description: 'Electric bill',
    date: new Date(2024, 9, 19).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 6,
    userId: 1,
    categoryId: 5,
    amount: 25.0,
    description: 'Movie tickets',
    date: new Date(2024, 9, 18).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 7,
    userId: 1,
    categoryId: 1,
    amount: 62.3,
    description: 'Groceries and supplies',
    date: new Date(2024, 9, 17).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 8,
    userId: 1,
    categoryId: 9,
    amount: 500.0,
    description: 'Freelance project payment',
    date: new Date(2024, 9, 16).toISOString(),
    type: 'INCOME',
  },
  {
    id: 9,
    userId: 1,
    categoryId: 6,
    amount: 120.0,
    description: 'New shoes',
    date: new Date(2024, 9, 15).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 10,
    userId: 1,
    categoryId: 7,
    amount: 75.0,
    description: 'Doctor visit',
    date: new Date(2024, 9, 14).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 11,
    userId: 1,
    categoryId: 2,
    amount: 35.5,
    description: 'Coffee and lunch',
    date: new Date(2024, 9, 13).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 12,
    userId: 1,
    categoryId: 10,
    amount: 200.0,
    description: 'Stock dividend',
    date: new Date(2024, 9, 12).toISOString(),
    type: 'INCOME',
  },
];

// Mock budgets
export const mockBudgets: Budget[] = [
  {
    id: 1,
    userId: 1,
    categoryId: 1,
    amount: 400.0,
    periodStart: new Date(2024, 9, 1).toISOString(),
    periodEnd: new Date(2024, 9, 31).toISOString(),
  },
  {
    id: 2,
    userId: 1,
    categoryId: 2,
    amount: 200.0,
    periodStart: new Date(2024, 9, 1).toISOString(),
    periodEnd: new Date(2024, 9, 31).toISOString(),
  },
  {
    id: 3,
    userId: 1,
    categoryId: 3,
    amount: 300.0,
    periodStart: new Date(2024, 9, 1).toISOString(),
    periodEnd: new Date(2024, 9, 31).toISOString(),
  },
  {
    id: 4,
    userId: 1,
    categoryId: 5,
    amount: 150.0,
    periodStart: new Date(2024, 9, 1).toISOString(),
    periodEnd: new Date(2024, 9, 31).toISOString(),
  },
];

// Helper function to generate a mock token
export const generateMockToken = (userId: number): string => {
  return `mock_token_${userId}_${Date.now()}`;
};

// Helper function to validate credentials
export const validateCredentials = (
  username: string,
  password: string
): { user: User; token: string } | null => {
  const user = mockUsers[username];
  if (user && user.password === password) {
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token: generateMockToken(user.id),
    };
  }
  return null;
};
