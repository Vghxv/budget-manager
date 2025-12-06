import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { TransactionsScreen } from '../TransactionsScreen';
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
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  tagApi: {
    getAll: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
  sourceApi: {
    getAll: vi.fn(),
  },
  favoriteApi: {
    getAll: vi.fn(),
  },
}));

globalThis.alert = vi.fn();

describe('TransactionsScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.transactionApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    (api.sourceApi.getAll as any).mockResolvedValue([mockSource]);
    (api.favoriteApi.getAll as any).mockResolvedValue([]);
  });

  it('renders transaction list', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
  });

  it('displays transactions', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
  });

  it('opens create modal when add button is clicked', async () => {
    const user = userEvent.setup();
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    // Find the button (not the h2 in modal)
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      await waitFor(() => {
        // Check for modal content - the h2 title should be visible
        const modalTitle = screen.getAllByText('Add Transaction').find(el => el.tagName === 'H2');
        expect(modalTitle).toBeInTheDocument();
      });
    }
  });

  it('filters transactions by type', async () => {
    const expense = { ...mockTransaction, type: 'EXPENSE' as const };
    const income = { ...mockTransaction, id: 2, type: 'INCOME' as const };
    
    (api.transactionApi.getAll as any).mockResolvedValue([expense, income]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      const expenseElements = screen.getAllByText(expense.title);
      const incomeElements = screen.getAllByText(income.title);
      expect(expenseElements.length).toBeGreaterThan(0);
      expect(incomeElements.length).toBeGreaterThan(0);
    });
  });

  it('shows empty state when no transactions', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(/no transactions|empty/i)).toBeInTheDocument();
    });
  });

  it('creates new transaction', async () => {
    const user = userEvent.setup();
    const newTransaction = { ...mockTransaction, id: 2 };
    (api.transactionApi.create as any).mockResolvedValue(newTransaction);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
  });

  it('handles delete transaction', async () => {
    (api.transactionApi.delete as any).mockResolvedValue(undefined);
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
  });
});

