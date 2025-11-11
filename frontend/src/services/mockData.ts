import type { User, Category, Transaction, Source, TransactionItem } from '../types';

// Developer account for testing
export const DEVELOPER_ACCOUNT = {
  username: 'developer',
  password: 'developer123',
  email: 'developer@expensetracker.local',
};

// Mock user data
export const mockUsers: Record<string, User & { password: string; email: string }> = {
  developer: {
    id: 1,
    username: 'developer',
    email: 'developer@expensetracker.local',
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
    sourceId: 1,
    amount: 85.5,
    description: 'Weekly grocery shopping',
    date: new Date(2024, 9, 23).toISOString(),
    type: 'EXPENSE',
    items: [
      { id: 1, categoryId: 1, amount: 12.99, description: 'Milk' },
      { id: 2, categoryId: 1, amount: 4.50, description: 'Bread' },
      { id: 3, categoryId: 1, amount: 8.99, description: 'Eggs' },
      { id: 4, categoryId: 1, amount: 15.99, description: 'Chicken breast' },
      { id: 5, categoryId: 1, amount: 6.99, description: 'Vegetables' },
      { id: 6, categoryId: 1, amount: 9.99, description: 'Fruits' },
      { id: 7, categoryId: 1, amount: 11.99, description: 'Cheese' },
      { id: 8, categoryId: 1, amount: 14.06, description: 'Other groceries' },
    ],
  },
  {
    id: 2,
    userId: 1,
    categoryId: 2,
    sourceId: 2,
    amount: 45.0,
    description: 'Dinner with friends',
    date: new Date(2024, 9, 22).toISOString(),
    type: 'EXPENSE',
    items: [
      { id: 9, categoryId: 2, amount: 18.50, description: 'Main course' },
      { id: 10, categoryId: 2, amount: 8.00, description: 'Appetizer' },
      { id: 11, categoryId: 2, amount: 6.50, description: 'Dessert' },
      { id: 12, categoryId: 2, amount: 12.00, description: 'Drinks' },
    ],
  },
  {
    id: 3,
    userId: 1,
    categoryId: 3,
    sourceId: 1,
    amount: 50.0,
    description: 'Gas for car',
    date: new Date(2024, 9, 21).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 4,
    userId: 1,
    categoryId: 8,
    sourceId: 1,
    amount: 5000.0,
    description: 'Monthly salary',
    date: new Date(2024, 9, 20).toISOString(),
    type: 'INCOME',
  },
  {
    id: 5,
    userId: 1,
    categoryId: 4,
    sourceId: 1,
    amount: 150.0,
    description: 'Electric bill',
    date: new Date(2024, 9, 19).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 6,
    userId: 1,
    categoryId: 5,
    sourceId: 3,
    amount: 25.0,
    description: 'Movie tickets',
    date: new Date(2024, 9, 18).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 7,
    userId: 1,
    categoryId: 1,
    sourceId: 3,
    amount: 62.3,
    description: 'Groceries and supplies',
    date: new Date(2024, 9, 17).toISOString(),
    type: 'EXPENSE',
    items: [
      { id: 13, categoryId: 1, amount: 19.99, description: 'Rice and pasta' },
      { id: 14, categoryId: 1, amount: 12.50, description: 'Canned goods' },
      { id: 15, categoryId: 1, amount: 8.99, description: 'Spices' },
      { id: 16, categoryId: 1, amount: 20.82, description: 'Cleaning supplies' },
    ],
  },
  {
    id: 8,
    userId: 1,
    categoryId: 9,
    sourceId: 1,
    amount: 500.0,
    description: 'Freelance project payment',
    date: new Date(2024, 9, 16).toISOString(),
    type: 'INCOME',
  },
  {
    id: 9,
    userId: 1,
    categoryId: 6,
    sourceId: 2,
    amount: 120.0,
    description: 'New shoes',
    date: new Date(2024, 9, 15).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 10,
    userId: 1,
    categoryId: 7,
    sourceId: 3,
    amount: 75.0,
    description: 'Doctor visit',
    date: new Date(2024, 9, 14).toISOString(),
    type: 'EXPENSE',
  },
  {
    id: 11,
    userId: 1,
    categoryId: 2,
    sourceId: 3,
    amount: 35.5,
    description: 'Coffee and lunch',
    date: new Date(2024, 9, 13).toISOString(),
    type: 'EXPENSE',
    items: [
      { id: 17, categoryId: 2, amount: 5.50, description: 'Coffee' },
      { id: 18, categoryId: 2, amount: 12.00, description: 'Sandwich' },
      { id: 19, categoryId: 2, amount: 4.00, description: 'Soup' },
      { id: 20, categoryId: 2, amount: 14.00, description: 'Salad' },
    ],
  },
  {
    id: 12,
    userId: 1,
    categoryId: 10,
    sourceId: 1,
    amount: 200.0,
    description: 'Stock dividend',
    date: new Date(2024, 9, 12).toISOString(),
    type: 'INCOME',
  },
];

// Mock sources (money sources)
export const mockSources: Source[] = [
  {
    id: 1,
    userId: 1,
    name: 'Bank Debit Card',
    icon: '🏦',
    color: '#3b82f6',
    createdAt: new Date(2024, 0, 1).toISOString(),
  },
  {
    id: 2,
    userId: 1,
    name: 'Credit Card',
    icon: '💳',
    color: '#ec4899',
    createdAt: new Date(2024, 0, 5).toISOString(),
  },
  {
    id: 3,
    userId: 1,
    name: 'Cash',
    icon: '💵',
    color: '#10b981',
    createdAt: new Date(2024, 0, 10).toISOString(),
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
