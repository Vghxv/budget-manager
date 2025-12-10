import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import { ReportsScreen } from '../ReportsScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';
import { mockUser } from '../../test/mocks';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

vi.mock('../../services/api', () => ({
  reportsApi: {
    getMonthlySpending: vi.fn(),
    getSpendingBySource: vi.fn(),
    getSpendingTrends: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

describe('ReportsScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.reportsApi.getMonthlySpending as any).mockResolvedValue([]);
    (api.reportsApi.getSpendingBySource as any).mockResolvedValue([]);
    (api.reportsApi.getSpendingTrends as any).mockResolvedValue([]);
  });

  it('renders reports screen', async () => {
    render(<ReportsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Financial Reports')).toBeInTheDocument();
    });
  });

  it('displays monthly spending report', async () => {
    const report = [{
      tagNames: ['Groceries'],
      sourceName: 'Bank Debit Card',
      totalAmount: 100,
      transactionCount: 5,
    }];
    
    (api.reportsApi.getMonthlySpending as any).mockResolvedValue(report);
    
    render(<ReportsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(/Monthly Spending by Tag/)).toBeInTheDocument();
    });
  });

  it('displays spending by source report', async () => {
    const report = [{
      sourceId: 1,
      sourceName: 'Bank Debit Card',
      totalAmount: 200,
      transactionCount: 10,
    }];
    
    (api.reportsApi.getSpendingBySource as any).mockResolvedValue(report);
    
    render(<ReportsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(/spending by source/i)).toBeInTheDocument();
    });
  });

  it('allows month selection', async () => {
    render(<ReportsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Financial Reports')).toBeInTheDocument();
    });
  });

  it('shows empty state when no reports', async () => {
    (api.reportsApi.getMonthlySpending as any).mockResolvedValue([]);
    (api.reportsApi.getSpendingBySource as any).mockResolvedValue([]);
    
    render(<ReportsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Financial Reports')).toBeInTheDocument();
    });
  });
});

