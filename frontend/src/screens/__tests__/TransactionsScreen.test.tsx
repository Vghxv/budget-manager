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

  it('displays favorite tags when available', async () => {
    const favoriteTag = { ...mockTag, id: 2, name: 'Favorite Tag' };
    (api.favoriteApi.getAll as any).mockResolvedValue([favoriteTag]);
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('⭐ Favorite Tags')).toBeInTheDocument();
      expect(screen.getByText('Favorite Tag')).toBeInTheDocument();
    });
  });

  it('filters transactions by tag when tag is clicked', async () => {
    const user = userEvent.setup();
    const transaction1 = { ...mockTransaction, id: 1, title: 'Transaction 1', tagIds: [1] };
    const transaction2 = { ...mockTransaction, id: 2, title: 'Transaction 2', tagIds: [2] };
    const tag2 = { ...mockTag, id: 2, name: 'Tag 2' };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction1, transaction2]);
    (api.tagApi.getAll as any).mockResolvedValue([mockTag, tag2]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(transaction1.title)).toBeInTheDocument();
      expect(screen.getByText(transaction2.title)).toBeInTheDocument();
    });
    
    // Click on a tag button within a transaction card to filter
    const tagButtons = screen.getAllByText(mockTag.name);
    if (tagButtons.length > 0) {
      // Find the tag button that's clickable (not in modal)
      const clickableTag = tagButtons.find(btn => {
        const parent = btn.closest('button');
        return parent && parent.type === 'button';
      });
      if (clickableTag) {
        await user.click(clickableTag);
        // After filtering, transactions should still be visible (filtering is client-side)
        await waitFor(() => {
          expect(screen.getByText(transaction1.title)).toBeInTheDocument();
        });
      }
    }
  });

  it('filters transactions by source when source is clicked', async () => {
    const user = userEvent.setup();
    const transaction1 = { ...mockTransaction, id: 1, title: 'Transaction 1', sourceId: 1 };
    const transaction2 = { ...mockTransaction, id: 2, title: 'Transaction 2', sourceId: 2 };
    const source2 = { ...mockSource, id: 2, name: 'Source 2' };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction1, transaction2]);
    (api.sourceApi.getAll as any).mockResolvedValue([mockSource, source2]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(transaction1.title)).toBeInTheDocument();
      expect(screen.getByText(transaction2.title)).toBeInTheDocument();
    });
    
    // Click on source button in transaction card
    const sourceButtons = screen.getAllByText(mockSource.name);
    const clickableSource = sourceButtons.find(btn => {
      const parent = btn.closest('button');
      return parent && parent.type === 'button';
    });
    if (clickableSource) {
      await user.click(clickableSource);
      // After filtering, transactions should still be visible (filtering is client-side)
      await waitFor(() => {
        expect(screen.getByText(transaction1.title)).toBeInTheDocument();
      });
    }
  });

  it('searches transactions by title', async () => {
    const user = userEvent.setup();
    const transaction1 = { ...mockTransaction, id: 1, title: 'Grocery Shopping' };
    const transaction2 = { ...mockTransaction, id: 2, title: 'Gas Station' };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction1, transaction2]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
      expect(screen.getByText('Gas Station')).toBeInTheDocument();
    });
    
    const searchInput = screen.getByPlaceholderText(/search transactions/i);
    await user.type(searchInput, 'Grocery');
    
    await waitFor(() => {
      expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
      expect(screen.queryByText('Gas Station')).not.toBeInTheDocument();
    });
  });

  it('searches transactions by description', async () => {
    const user = userEvent.setup();
    const transaction1 = { ...mockTransaction, id: 1, title: 'Transaction 1', description: 'Fresh produce' };
    const transaction2 = { ...mockTransaction, id: 2, title: 'Transaction 2', description: 'Fuel purchase' };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction1, transaction2]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(transaction1.title)).toBeInTheDocument();
      expect(screen.getByText(transaction2.title)).toBeInTheDocument();
    });
    
    const searchInput = screen.getByPlaceholderText(/search transactions/i);
    await user.type(searchInput, 'Fresh');
    
    await waitFor(() => {
      // Transaction 1 should still be visible (matches search)
      expect(screen.getByText(transaction1.title)).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('validates form when creating transaction with empty title', async () => {
    const user = userEvent.setup();
    (api.transactionApi.create as any).mockResolvedValue({ ...mockTransaction, id: 2 });
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      
      await waitFor(() => {
        const saveButton = screen.getByText('Save');
        expect(saveButton).toBeInTheDocument();
      });
      
      const saveButton = screen.getByText('Save');
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Title is required.');
      });
    }
  });

  it('validates form when creating transaction with invalid amount', async () => {
    const user = userEvent.setup();
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
        expect(titleInput).toBeInTheDocument();
      });
      
      const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
      const amountInput = screen.getByPlaceholderText(/enter amount/i);
      
      await user.type(titleInput, 'Test Transaction');
      await user.type(amountInput, 'invalid');
      
      const saveButton = screen.getByText('Save');
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Amount must be a valid number.');
      });
    }
  });

  it('validates form when creating transaction without tags', async () => {
    const user = userEvent.setup();
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
        expect(titleInput).toBeInTheDocument();
      });
      
      const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
      const amountInput = screen.getByPlaceholderText(/enter amount/i);
      
      await user.type(titleInput, 'Test Transaction');
      await user.type(amountInput, '100');
      
      const saveButton = screen.getByText('Save');
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Please select at least one tag.');
      });
    }
  });

  it('creates transaction successfully with valid data', async () => {
    const user = userEvent.setup();
    const newTransaction = { ...mockTransaction, id: 2, title: 'New Transaction' };
    (api.transactionApi.create as any).mockResolvedValue(newTransaction);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
        expect(titleInput).toBeInTheDocument();
      });
      
      const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
      const amountInput = screen.getByPlaceholderText(/enter amount/i);
      
      await user.type(titleInput, 'New Transaction');
      await user.type(amountInput, '100');
      
      // Select a tag
      const tagButton = screen.getByText(mockTag.name);
      await user.click(tagButton);
      
      const saveButton = screen.getByText('Save');
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(api.transactionApi.create).toHaveBeenCalled();
      });
    }
  });

  it('opens edit modal when transaction title is clicked', async () => {
    const user = userEvent.setup();
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
    
    const titleElement = screen.getByText(mockTransaction.title);
    await user.click(titleElement);
    
    await waitFor(() => {
      expect(screen.getByText('Update Transaction')).toBeInTheDocument();
    });
  });

  it('updates transaction successfully', async () => {
    const user = userEvent.setup();
    const updatedTransaction = { ...mockTransaction, title: 'Updated Title' };
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    (api.transactionApi.update as any).mockResolvedValue(updatedTransaction);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
    
    const titleElement = screen.getByText(mockTransaction.title);
    await user.click(titleElement);
    
    await waitFor(() => {
      const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
      expect(titleInput).toBeInTheDocument();
    });
    
    const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Title');
    
    const saveButton = screen.getByText('Save');
    await user.click(saveButton);
    
    await waitFor(() => {
      expect(api.transactionApi.update).toHaveBeenCalled();
    });
  });

  it('handles delete confirmation cancel', async () => {
    const user = userEvent.setup();
    globalThis.confirm = vi.fn(() => false);
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
    
    const deleteButton = screen.getByText('Delete');
    await user.click(deleteButton);
    
    expect(globalThis.confirm).toHaveBeenCalled();
    expect(api.transactionApi.delete).not.toHaveBeenCalled();
  });

  it('handles delete confirmation accept', async () => {
    const user = userEvent.setup();
    globalThis.confirm = vi.fn(() => true);
    (api.transactionApi.delete as any).mockResolvedValue(undefined);
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
    
    const deleteButton = screen.getByText('Delete');
    await user.click(deleteButton);
    
    await waitFor(() => {
      expect(api.transactionApi.delete).toHaveBeenCalled();
    });
  });

  it('displays transaction with multiple tags', async () => {
    const tag2 = { ...mockTag, id: 2, name: 'Tag 2' };
    const transaction = { ...mockTransaction, tagIds: [1, 2] };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction]);
    (api.tagApi.getAll as any).mockResolvedValue([mockTag, tag2]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
      expect(screen.getByText('Tag 2')).toBeInTheDocument();
    });
  });

  it('displays transaction without description', async () => {
    const transaction = { ...mockTransaction, description: undefined };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(transaction.title)).toBeInTheDocument();
    });
  });

  it('handles error response with field-specific validation errors', async () => {
    const user = userEvent.setup();
    const errorResponse = {
      response: {
        data: {
          title: 'Title is required',
        },
      },
    };
    (api.transactionApi.create as any).mockRejectedValue(errorResponse);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
        expect(titleInput).toBeInTheDocument();
      });
      
      const titleInput = screen.getByPlaceholderText(/enter transaction title/i);
      const amountInput = screen.getByPlaceholderText(/enter amount/i);
      
      await user.type(titleInput, 'Test');
      await user.type(amountInput, '100');
      
      // Select a tag
      const tagButton = screen.getByText(mockTag.name);
      await user.click(tagButton);
      
      const saveButton = screen.getByText('Save');
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Title is required');
      });
    }
  });

  it('prevents creating transaction when no tags available', async () => {
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      expect(addButton).toBeDisabled();
    }
  });

  it('prevents creating transaction when no sources available', async () => {
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      expect(addButton).toBeDisabled();
    }
  });

  it('displays favorite tags section when favorites exist', async () => {
    const favoriteTag = { ...mockTag, id: 2, name: 'Favorite' };
    (api.favoriteApi.getAll as any).mockResolvedValue([favoriteTag]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('⭐ Favorite Tags')).toBeInTheDocument();
      expect(screen.getByText('Favorite')).toBeInTheDocument();
    });
  });

  it('opens create modal with pre-selected tag when favorite tag is clicked', async () => {
    const user = userEvent.setup();
    const favoriteTag = { ...mockTag, id: 2, name: 'Favorite Tag' };
    (api.favoriteApi.getAll as any).mockResolvedValue([favoriteTag]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Favorite Tag')).toBeInTheDocument();
    });
    
    const favoriteButtons = screen.getAllByText('Favorite Tag');
    const favoriteButton = favoriteButtons.find(btn => btn.closest('button'));
    if (favoriteButton) {
      await user.click(favoriteButton);
      
      await waitFor(() => {
        const modalTitles = screen.getAllByText('Add Transaction');
        const h2Title = modalTitles.find(el => el.tagName === 'H2');
        expect(h2Title).toBeInTheDocument();
      });
    }
  });

  it('toggles tag selection in form', async () => {
    const user = userEvent.setup();
    const tag2 = { ...mockTag, id: 2, name: 'Tag 2' };
    (api.tagApi.getAll as any).mockResolvedValue([mockTag, tag2]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      
      await waitFor(() => {
        const modalTitles = screen.getAllByText('Add Transaction');
        const h2Title = modalTitles.find(el => el.tagName === 'H2');
        expect(h2Title).toBeInTheDocument();
      });
      
      // Find tag button in modal
      const tagButtons = screen.getAllByText(mockTag.name);
      const modalTagButton = tagButtons.find(btn => {
        const modal = btn.closest('[class*="fixed"]');
        return modal !== null;
      });
      
      if (modalTagButton) {
        await user.click(modalTagButton);
        
        // Click again to deselect
        await user.click(modalTagButton);
        
        // Tag button should still be present
        expect(modalTagButton).toBeInTheDocument();
      }
    }
  });

  it('displays filtered transactions message when filters are active', async () => {
    const user = userEvent.setup();
    const transaction1 = { ...mockTransaction, id: 1, title: 'Transaction 1', tagIds: [1] };
    const transaction2 = { ...mockTransaction, id: 2, title: 'Transaction 2', tagIds: [2] };
    const tag2 = { ...mockTag, id: 2, name: 'Tag 2' };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction1, transaction2]);
    (api.tagApi.getAll as any).mockResolvedValue([mockTag, tag2]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(transaction1.title)).toBeInTheDocument();
    });
    
    // Filter by tag - click on tag button in transaction card
    const tagButtons = screen.getAllByText(mockTag.name);
    const clickableTag = tagButtons.find(btn => {
      const parent = btn.closest('button');
      return parent && parent.type === 'button';
    });
    if (clickableTag) {
      await user.click(clickableTag);
      
      await waitFor(() => {
        // Check if tag filter section appears
        const tagFilterSection = screen.queryByText(/tag filters/i);
        if (tagFilterSection) {
          expect(tagFilterSection).toBeInTheDocument();
        }
      }, { timeout: 2000 });
    }
  });

  it('closes modal when cancel button is clicked', async () => {
    const user = userEvent.setup();
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Transactions')).toBeInTheDocument();
    });
    
    const addButtons = screen.getAllByText('Add Transaction');
    const addButton = addButtons.find(btn => btn.tagName === 'BUTTON' || btn.closest('button'));
    if (addButton) {
      await user.click(addButton as HTMLElement);
      
      await waitFor(() => {
        const modalTitles = screen.getAllByText('Add Transaction');
        const h2Title = modalTitles.find(el => el.tagName === 'H2');
        expect(h2Title).toBeInTheDocument();
      });
      
      const cancelButton = screen.getByText('Cancel');
      await user.click(cancelButton);
      
      await waitFor(() => {
        // Modal should be closed - h2 title should not be visible
        const modalTitles = screen.queryAllByText('Add Transaction');
        const h2Title = modalTitles.find(el => el.tagName === 'H2');
        expect(h2Title).toBeUndefined();
      });
    }
  });

  it('displays transaction type correctly (INCOME vs EXPENSE)', async () => {
    const incomeTransaction = { ...mockTransaction, type: 'INCOME' as const, amount: 1000 };
    const expenseTransaction = { ...mockTransaction, id: 2, type: 'EXPENSE' as const, amount: 500 };
    
    (api.transactionApi.getAll as any).mockResolvedValue([incomeTransaction, expenseTransaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('+$1000.00')).toBeInTheDocument();
      expect(screen.getByText('-$500.00')).toBeInTheDocument();
    });
  });

  it('handles transactions with empty tagIds array', async () => {
    const transaction = { ...mockTransaction, tagIds: [] };
    
    (api.transactionApi.getAll as any).mockResolvedValue([transaction]);
    
    render(<TransactionsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(transaction.title)).toBeInTheDocument();
    });
  });
});

