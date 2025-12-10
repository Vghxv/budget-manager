import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import { DashboardScreen } from '../DashboardScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';
import { mockUser, mockTransaction, mockSource, mockTag } from '../../test/mocks';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

vi.mock('../../services/api', () => ({
  transactionApi: {
    getAll: vi.fn(),
  },
  sourceApi: {
    getAll: vi.fn(),
  },
  tagApi: {
    getAll: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

describe('DashboardScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
  });

  it('shows loading state initially', () => {
    (api.transactionApi.getAll as any).mockImplementation(() => new Promise(() => {}));
    
    render(<DashboardScreen />);
    // Loading state shows a spinner SVG
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('displays dashboard header with username', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText(`Welcome back, ${mockUser.username}!`)).toBeInTheDocument();
    });
  });

  it('displays balance overview with zero values when no transactions', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Balance Overview')).toBeInTheDocument();
      const zeroElements = screen.getAllByText('$0.00');
      expect(zeroElements.length).toBeGreaterThan(0);
    });
  });

  it('calculates and displays total income', async () => {
    const incomeTransaction = {
      ...mockTransaction,
      type: 'INCOME' as const,
      amount: 1000,
    };
    
    (api.transactionApi.getAll as any).mockResolvedValue([incomeTransaction]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      const incomeElements = screen.getAllByText('$1000.00');
      expect(incomeElements.length).toBeGreaterThan(0);
    });
  });

  it('calculates and displays total expenses', async () => {
    const expenseTransaction = {
      ...mockTransaction,
      type: 'EXPENSE' as const,
      amount: 500,
    };
    
    (api.transactionApi.getAll as any).mockResolvedValue([expenseTransaction]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      const expenseElements = screen.getAllByText('$500.00');
      expect(expenseElements.length).toBeGreaterThan(0);
    });
  });

  it('calculates net balance correctly', async () => {
    const income = { ...mockTransaction, type: 'INCOME' as const, amount: 1000 };
    const expense = { ...mockTransaction, id: 2, type: 'EXPENSE' as const, amount: 300 };
    
    (api.transactionApi.getAll as any).mockResolvedValue([income, expense]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('$700.00')).toBeInTheDocument();
    });
  });

  it('displays sources with spending', async () => {
    const expenseTransaction = {
      ...mockTransaction,
      type: 'EXPENSE' as const,
      amount: 100,
      sourceId: mockSource.id,
    };
    
    (api.transactionApi.getAll as any).mockResolvedValue([expenseTransaction]);
    (api.sourceApi.getAll as any).mockResolvedValue([mockSource]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Money Sources')).toBeInTheDocument();
      expect(screen.getByText(/Total Sources:/)).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText(mockSource.name)).toBeInTheDocument();
      const amountElements = screen.getAllByText('$100.00');
      expect(amountElements.length).toBeGreaterThan(0);
    });
  });

  it('displays empty state when no sources', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(/Total Sources:/)).toBeInTheDocument();
      expect(screen.getByText('0')).toBeInTheDocument();
    });
  });

  it('displays recent transactions', async () => {
    const transaction = {
      ...mockTransaction,
      title: 'Test Transaction',
      description: 'Test description',
    };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Recent Transactions')).toBeInTheDocument();
      expect(screen.getByText('Test Transaction')).toBeInTheDocument();
      expect(screen.getByText('Test description')).toBeInTheDocument();
    });
  });

  it('displays transaction tags', async () => {
    const transaction = {
      ...mockTransaction,
      tagIds: [mockTag.id],
    };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });
  });

  it('displays empty state when no transactions', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('No transactions yet')).toBeInTheDocument();
    });
  });

  it('limits recent transactions to 5', async () => {
    const transactions = Array.from({ length: 10 }, (_, i) => ({
      ...mockTransaction,
      id: i + 1,
      title: `Transaction ${i + 1}`,
    }));
    
    (api.transactionApi.getAll as any).mockResolvedValue(transactions);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transaction 1')).toBeInTheDocument();
      expect(screen.getByText('Transaction 5')).toBeInTheDocument();
      expect(screen.queryByText('Transaction 6')).not.toBeInTheDocument();
    });
  });

  it('displays income transactions with green color', async () => {
    const incomeTransaction = {
      ...mockTransaction,
      type: 'INCOME' as const,
      amount: 100,
      title: 'Income',
    };
    
    (api.transactionApi.getAll as any).mockResolvedValue([incomeTransaction]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      const amountElement = screen.getByText('+$100.00');
      expect(amountElement).toHaveClass('text-green-700');
    });
  });

  it('displays expense transactions with red color', async () => {
    const expenseTransaction = {
      ...mockTransaction,
      type: 'EXPENSE' as const,
      amount: 50,
      title: 'Expense',
    };
    
    (api.transactionApi.getAll as any).mockResolvedValue([expenseTransaction]);
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<DashboardScreen />);
    
    await waitFor(() => {
      const amountElement = screen.getByText('-$50.00');
      expect(amountElement).toHaveClass('text-red-700');
    });
  });
});

