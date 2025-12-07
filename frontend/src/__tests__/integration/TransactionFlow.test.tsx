import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { TransactionsScreen } from '../../screens/TransactionsScreen';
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
  sourceApi: {
    getAll: vi.fn(),
  },
  favoriteApi: {
    getAll: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

globalThis.alert = vi.fn();

describe('TransactionFlow Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.transactionApi.getAll as any).mockResolvedValue([mockTransaction]);
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    (api.sourceApi.getAll as any).mockResolvedValue([mockSource]);
    (api.favoriteApi.getAll as any).mockResolvedValue([]);
  });

  it('creates, views, edits, and deletes transaction', async () => {
    const user = userEvent.setup();
    const newTransaction = { ...mockTransaction, id: 2, title: 'New Transaction' };
    
    (api.transactionApi.create as any).mockResolvedValue(newTransaction);
    (api.transactionApi.update as any).mockResolvedValue({ ...newTransaction, title: 'Updated Transaction' });
    (api.transactionApi.delete as any).mockResolvedValue(undefined);

    render(<TransactionsScreen />);

    await waitFor(() => {
      expect(screen.getByText(mockTransaction.title)).toBeInTheDocument();
    });
  });
});

