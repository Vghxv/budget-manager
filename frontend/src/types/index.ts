export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
  role: number; // 0 = Administrator, 1 = developer, 2 = user
}

export interface Tag {
  id: number;
  userId: number;
  name: string;
  type: 'EXPENSE' | 'INCOME';
  color: string;
  icon: string;
  createdAt?: string;
}

export interface TagTemplate {
  id: number;
  name: string;
  type: 'EXPENSE' | 'INCOME';
  color: string;
  icon: string;
  description?: string;
}

export interface Source {
  id: number;
  userId: number;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
}

export interface Transaction {
  id: number;
  userId: number;
  tagIds: number[];
  sourceId: number;
  amount: number;
  title: string;
  description: string;
  date: string;
  type: 'EXPENSE' | 'INCOME';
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
