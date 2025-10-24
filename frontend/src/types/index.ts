export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  type: 'EXPENSE' | 'INCOME';
  color: string;
  icon: string;
}

export interface TransactionItem {
  id: number;
  categoryId: number;
  amount: number;
  description: string;
}

export interface Transaction {
  id: number;
  userId: number;
  categoryId: number;
  amount: number;
  description: string;
  date: string;
  type: 'EXPENSE' | 'INCOME';
  items?: TransactionItem[];
}

export interface Budget {
  id: number;
  userId: number;
  categoryId: number;
  amount: number;
  periodStart: string;
  periodEnd: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}
