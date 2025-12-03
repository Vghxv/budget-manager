import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { AppNavigator } from '../AppNavigator';
import { useAuth } from '../../context/AuthContext';
import { mockUser } from '../../test/mocks';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

describe('AppNavigator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows login screen when user is not authenticated', () => {
    (useAuth as any).mockReturnValue({
      user: null,
    });

    render(<AppNavigator />, { skipRouter: true });

    expect(screen.getByText('Expense Tracker')).toBeInTheDocument();
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
  });

  it('shows main tabs when user is authenticated', () => {
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });

    render(<AppNavigator />, { skipRouter: true });

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('renders all tab links', () => {
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });

    render(<AppNavigator />, { skipRouter: true });

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Transactions')).toBeInTheDocument();
    expect(screen.getByText('Tags')).toBeInTheDocument();
    expect(screen.getByText('Sources')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
  });

  it('navigates to dashboard by default', () => {
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });

    render(<AppNavigator />, { skipRouter: true });

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('navigates to transactions screen', async () => {
    const user = userEvent.setup();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });

    render(<AppNavigator />, { skipRouter: true });

    const transactionsLink = screen.getByText('Transactions');
    await user.click(transactionsLink);

    await waitFor(() => {
      expect(screen.getByText(/transactions/i)).toBeInTheDocument();
    });
  });

  it('highlights active tab', () => {
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });

    render(<AppNavigator />, { skipRouter: true });

    const dashboardLink = screen.getByText('Dashboard').closest('a');
    expect(dashboardLink).toHaveClass('text-blue-600');
  });
});

