import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { AdminScreen } from '../AdminScreen';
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
  adminApi: {
    getAllUsers: vi.fn(),
    getAllTags: vi.fn(),
    getAllSources: vi.fn(),
    getAllTransactions: vi.fn(),
    updateUser: vi.fn(),
    updateTag: vi.fn(),
    updateSource: vi.fn(),
    updateTransaction: vi.fn(),
    deleteUser: vi.fn(),
    deleteTag: vi.fn(),
    deleteSource: vi.fn(),
    deleteTransaction: vi.fn(),
    updateUserRole: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

const mockAdminUser = { ...mockUser, role: 0 };
const mockRegularUser = { ...mockUser, role: 2 };

describe('AdminScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.confirm = vi.fn(() => true);
  });

  it('redirects non-admin users to dashboard', () => {
    (useAuth as any).mockReturnValue({
      user: mockRegularUser,
    });

    render(<AdminScreen />);
    
    // Should redirect, so AdminScreen content should not be visible
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
  });

  it('redirects when user is null', () => {
    (useAuth as any).mockReturnValue({
      user: null,
    });

    render(<AdminScreen />);
    
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
  });

  it('renders admin panel for admin users', async () => {
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue([]);

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });
  });

  it('loads and displays users', async () => {
    const mockUsers = [
      { id: 1, username: 'user1', email: 'user1@test.com', role: 2, createdAt: '2024-01-01' },
      { id: 2, username: 'user2', email: 'user2@test.com', role: 1, createdAt: '2024-01-02' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue(mockUsers);

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('user1')).toBeInTheDocument();
      expect(screen.getByText('user2')).toBeInTheDocument();
    });
  });

  it('loads and displays tags', async () => {
    const mockTags = [
      { id: 1, userId: 1, name: 'Tag1', type: 'EXPENSE', color: '#ff0000', icon: '🏷️' },
      { id: 2, userId: 1, name: 'Tag2', type: 'INCOME', color: '#00ff00', icon: '💰' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllTags as any).mockResolvedValue(mockTags);

    render(<AdminScreen />);
    
    // Switch to tags tab
    const tagsTab = screen.getByText('tags');
    await userEvent.click(tagsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Tag1')).toBeInTheDocument();
      expect(screen.getByText('Tag2')).toBeInTheDocument();
    });
  });

  it('loads and displays sources', async () => {
    const mockSources = [
      { id: 1, userId: 1, name: 'Source1', icon: '💳', color: '#0000ff' },
      { id: 2, userId: 1, name: 'Source2', icon: '💵', color: '#ffff00' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllSources as any).mockResolvedValue(mockSources);

    render(<AdminScreen />);
    
    // Switch to sources tab
    const sourcesTab = screen.getByText('sources');
    await userEvent.click(sourcesTab);
    
    await waitFor(() => {
      expect(screen.getByText('Source1')).toBeInTheDocument();
      expect(screen.getByText('Source2')).toBeInTheDocument();
    });
  });

  it('loads and displays transactions', async () => {
    const mockTransactions = [
      { id: 1, userId: 1, title: 'Transaction1', amount: 100, type: 'EXPENSE', date: '2024-01-01', tagIds: [1], sourceId: 1 },
      { id: 2, userId: 1, title: 'Transaction2', amount: 200, type: 'INCOME', date: '2024-01-02', tagIds: [2], sourceId: 2 },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllTransactions as any).mockResolvedValue(mockTransactions);

    render(<AdminScreen />);
    
    // Switch to transactions tab
    const transactionsTab = screen.getByText('transactions');
    await userEvent.click(transactionsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Transaction1')).toBeInTheDocument();
      expect(screen.getByText('Transaction2')).toBeInTheDocument();
    });
  });

  it('handles edit for users', async () => {
    const mockUsers = [
      { id: 1, username: 'user1', email: 'user1@test.com', role: 2, createdAt: '2024-01-01' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue(mockUsers);
    (api.adminApi.updateUser as any).mockResolvedValue({ ...mockUsers[0], username: 'user1updated' });

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('user1')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText('Edit');
    await userEvent.click(editButton);
    
    // Should show edit form
    const saveButton = screen.getByText('Save');
    expect(saveButton).toBeInTheDocument();
    
    // Update username
    const usernameInput = document.querySelector('input[type="text"]') as HTMLInputElement;
    await userEvent.clear(usernameInput);
    await userEvent.type(usernameInput, 'user1updated');
    
    await userEvent.click(saveButton);
    
    await waitFor(() => {
      expect(api.adminApi.updateUser).toHaveBeenCalledWith(1, expect.objectContaining({ username: 'user1updated' }));
    });
  });

  it('handles delete for users', async () => {
    const mockUsers = [
      { id: 1, username: 'user1', email: 'user1@test.com', role: 2, createdAt: '2024-01-01' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue(mockUsers);
    (api.adminApi.deleteUser as any).mockResolvedValue(undefined);

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('user1')).toBeInTheDocument();
    });
    
    const deleteButton = screen.getByText('Delete');
    await userEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(api.adminApi.deleteUser).toHaveBeenCalledWith(1);
    });
  });

  it('handles role change for users', async () => {
    const mockUsers = [
      { id: 1, username: 'user1', email: 'user1@test.com', role: 2, createdAt: '2024-01-01' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue(mockUsers);
    (api.adminApi.updateUserRole as any).mockResolvedValue({ ...mockUsers[0], role: 1 });

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('user1')).toBeInTheDocument();
    });
    
    // Find the role select (not in edit mode)
    const roleSelects = document.querySelectorAll('select');
    const roleSelect = Array.from(roleSelects).find(select => 
      select.querySelector('option[value="0"]') && 
      select.querySelector('option[value="1"]') && 
      select.querySelector('option[value="2"]')
    ) as HTMLSelectElement;
    
    expect(roleSelect).toBeInTheDocument();
    await userEvent.selectOptions(roleSelect, '1');
    
    await waitFor(() => {
      expect(api.adminApi.updateUserRole).toHaveBeenCalledWith(1, 1);
    });
  });

  it('handles edit for tags', async () => {
    const mockTags = [
      { id: 1, userId: 1, name: 'Tag1', type: 'EXPENSE', color: '#ff0000', icon: '🏷️' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllTags as any).mockResolvedValue(mockTags);
    (api.adminApi.updateTag as any).mockResolvedValue({ ...mockTags[0], name: 'Tag1Updated' });

    render(<AdminScreen />);
    
    const tagsTab = screen.getByText('tags');
    await userEvent.click(tagsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Tag1')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText('Edit');
    await userEvent.click(editButton);
    
    const saveButton = screen.getByText('Save');
    expect(saveButton).toBeInTheDocument();
    
    await userEvent.click(saveButton);
    
    await waitFor(() => {
      expect(api.adminApi.updateTag).toHaveBeenCalled();
    });
  });

  it('handles delete for tags', async () => {
    const mockTags = [
      { id: 1, userId: 1, name: 'Tag1', type: 'EXPENSE', color: '#ff0000', icon: '🏷️' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllTags as any).mockResolvedValue(mockTags);
    (api.adminApi.deleteTag as any).mockResolvedValue(undefined);

    render(<AdminScreen />);
    
    const tagsTab = screen.getByText('tags');
    await userEvent.click(tagsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Tag1')).toBeInTheDocument();
    });
    
    const deleteButton = screen.getByText('Delete');
    await userEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(api.adminApi.deleteTag).toHaveBeenCalledWith(1);
    });
  });

  it('handles edit for sources', async () => {
    const mockSources = [
      { id: 1, userId: 1, name: 'Source1', icon: '💳', color: '#0000ff' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllSources as any).mockResolvedValue(mockSources);
    (api.adminApi.updateSource as any).mockResolvedValue({ ...mockSources[0], name: 'Source1Updated' });

    render(<AdminScreen />);
    
    const sourcesTab = screen.getByText('sources');
    await userEvent.click(sourcesTab);
    
    await waitFor(() => {
      expect(screen.getByText('Source1')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText('Edit');
    await userEvent.click(editButton);
    
    const saveButton = screen.getByText('Save');
    expect(saveButton).toBeInTheDocument();
    
    await userEvent.click(saveButton);
    
    await waitFor(() => {
      expect(api.adminApi.updateSource).toHaveBeenCalled();
    });
  });

  it('handles delete for sources', async () => {
    const mockSources = [
      { id: 1, userId: 1, name: 'Source1', icon: '💳', color: '#0000ff' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllSources as any).mockResolvedValue(mockSources);
    (api.adminApi.deleteSource as any).mockResolvedValue(undefined);

    render(<AdminScreen />);
    
    const sourcesTab = screen.getByText('sources');
    await userEvent.click(sourcesTab);
    
    await waitFor(() => {
      expect(screen.getByText('Source1')).toBeInTheDocument();
    });
    
    const deleteButton = screen.getByText('Delete');
    await userEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(api.adminApi.deleteSource).toHaveBeenCalledWith(1);
    });
  });

  it('handles edit for transactions', async () => {
    const mockTransactions = [
      { id: 1, userId: 1, title: 'Transaction1', amount: 100, type: 'EXPENSE', date: '2024-01-01', tagIds: [1], sourceId: 1 },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllTransactions as any).mockResolvedValue(mockTransactions);
    (api.adminApi.updateTransaction as any).mockResolvedValue({ ...mockTransactions[0], title: 'Transaction1Updated' });

    render(<AdminScreen />);
    
    const transactionsTab = screen.getByText('transactions');
    await userEvent.click(transactionsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Transaction1')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText('Edit');
    await userEvent.click(editButton);
    
    const saveButton = screen.getByText('Save');
    expect(saveButton).toBeInTheDocument();
    
    await userEvent.click(saveButton);
    
    await waitFor(() => {
      expect(api.adminApi.updateTransaction).toHaveBeenCalled();
    });
  });

  it('handles delete for transactions', async () => {
    const mockTransactions = [
      { id: 1, userId: 1, title: 'Transaction1', amount: 100, type: 'EXPENSE', date: '2024-01-01', tagIds: [1], sourceId: 1 },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllTransactions as any).mockResolvedValue(mockTransactions);
    (api.adminApi.deleteTransaction as any).mockResolvedValue(undefined);

    render(<AdminScreen />);
    
    const transactionsTab = screen.getByText('transactions');
    await userEvent.click(transactionsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Transaction1')).toBeInTheDocument();
    });
    
    const deleteButton = screen.getByText('Delete');
    await userEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(api.adminApi.deleteTransaction).toHaveBeenCalledWith(1);
    });
  });

  it('handles cancel edit', async () => {
    const mockUsers = [
      { id: 1, username: 'user1', email: 'user1@test.com', role: 2, createdAt: '2024-01-01' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue(mockUsers);

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('user1')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText('Edit');
    await userEvent.click(editButton);
    
    const cancelButton = screen.getByText('Cancel');
    await userEvent.click(cancelButton);
    
    // Should show edit button again
    await waitFor(() => {
      expect(screen.getByText('Edit')).toBeInTheDocument();
    });
  });

  it('handles loading state', () => {
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockImplementation(() => new Promise(() => {}));

    render(<AdminScreen />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('handles error when loading data', async () => {
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockRejectedValue(new Error('Failed to load'));

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalled();
    });
  });

  it('handles error when updating', async () => {
    const mockUsers = [
      { id: 1, username: 'user1', email: 'user1@test.com', role: 2, createdAt: '2024-01-01' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue(mockUsers);
    (api.adminApi.updateUser as any).mockRejectedValue(new Error('Failed to update'));

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('user1')).toBeInTheDocument();
    });
    
    const editButton = screen.getByText('Edit');
    await userEvent.click(editButton);
    
    const saveButton = screen.getByText('Save');
    await userEvent.click(saveButton);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalled();
    });
  });

  it('handles error when deleting', async () => {
    const mockUsers = [
      { id: 1, username: 'user1', email: 'user1@test.com', role: 2, createdAt: '2024-01-01' },
    ];
    
    (useAuth as any).mockReturnValue({
      user: mockAdminUser,
    });
    (api.adminApi.getAllUsers as any).mockResolvedValue(mockUsers);
    (api.adminApi.deleteUser as any).mockRejectedValue(new Error('Failed to delete'));

    render(<AdminScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('user1')).toBeInTheDocument();
    });
    
    const deleteButton = screen.getByText('Delete');
    await userEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalled();
    });
  });
});

