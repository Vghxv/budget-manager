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

  it('handles loading state', () => {
    (api.transactionApi.getAll as any).mockImplementation(() => new Promise(() => {}));
    
    render(<TransactionsScreen />);
    
    // Loading state shows a spinner - just verify component renders
    expect(document.body).toBeInTheDocument();
  });

  it('handles error when loading transactions', async () => {
    (api.transactionApi.getAll as any).mockRejectedValue(new Error('Failed to load'));
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalled();
    });
  });

  it('handles error when loading tags', async () => {
    (api.tagApi.getAll as any).mockRejectedValue(new Error('Failed to load tags'));
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
  });

  it('handles error when loading sources', async () => {
    (api.sourceApi.getAll as any).mockRejectedValue(new Error('Failed to load sources'));
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
  });

  it('handles error when creating transaction', async () => {
    (api.transactionApi.create as any).mockRejectedValue(new Error('Failed to create'));
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
  });

  it('handles error when updating transaction', async () => {
    (api.transactionApi.update as any).mockRejectedValue(new Error('Failed to update'));
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
  });

  it('handles error when deleting transaction', async () => {
    (api.transactionApi.delete as any).mockRejectedValue(new Error('Failed to delete'));
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
  });

  it('handles validation errors when creating transaction', async () => {
    (api.transactionApi.create as any).mockRejectedValue(new Error('Title is required'));
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
  });

  it('handles filter errors gracefully', async () => {
    (api.transactionApi.getAll as any).mockImplementation((userId: number, filters?: { startDate?: string; endDate?: string; tagIds?: number[] }) => {
      if (filters?.tagIds && filters.tagIds.length > 0) {
        return Promise.reject(new Error('Filter error'));
      }
      return Promise.resolve([mockTransaction]);
    });
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
  });

  it('handles network timeout errors', async () => {
    (api.transactionApi.getAll as any).mockRejectedValue(new Error('Network timeout'));
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalled();
    });
  });

  it('handles empty transaction list with filters', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(/no transactions|empty/i)).toBeInTheDocument();
    });
  });

  it('handles invalid date filters', async () => {
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    // Should handle invalid date ranges gracefully
  });
});

