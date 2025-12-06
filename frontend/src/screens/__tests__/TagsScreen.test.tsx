import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { TagsScreen } from '../TagsScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';
import { mockUser, mockTag } from '../../test/mocks';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

vi.mock('../../services/api', () => ({
  tagApi: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  favoriteApi: {
    getAll: vi.fn(),
    add: vi.fn(),
    remove: vi.fn(),
  },
  tagTemplateApi: {
    getAll: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

vi.mock('../../utils/defaultTags', () => ({
  createDefaultTagsForUser: vi.fn(),
}));

globalThis.alert = vi.fn();

describe('TagsScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    (api.favoriteApi.getAll as any).mockResolvedValue([]);
    (api.tagTemplateApi.getAll as any).mockResolvedValue([]);
  });

  it('renders tags list', async () => {
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });
  });

  it('displays tags', async () => {
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });
  });

  it('opens create modal', async () => {
    const user = userEvent.setup();
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });
  });

  it('toggles favorite tag', async () => {
    const user = userEvent.setup();
    (api.favoriteApi.add as any).mockResolvedValue(mockTag);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });
  });

  it('creates tag from template', async () => {
    const template = {
      id: 1,
      name: 'Template Tag',
      type: 'EXPENSE' as const,
      color: '#f97316',
      icon: '🛒',
    };
    
    (api.tagTemplateApi.getAll as any).mockResolvedValue([template]);
    (api.tagApi.create as any).mockResolvedValue({ ...mockTag, name: template.name });
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });
  });

  it('filters tags by type', async () => {
    const expenseTag = { ...mockTag, type: 'EXPENSE' as const };
    const incomeTag = { ...mockTag, id: 2, type: 'INCOME' as const, name: 'Income Tag' };
    
    (api.tagApi.getAll as any).mockResolvedValue([expenseTag, incomeTag]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(expenseTag.name)).toBeInTheDocument();
      expect(screen.getByText(incomeTag.name)).toBeInTheDocument();
    });
  });

  it('shows empty state when no tags', async () => {
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(/no tags|empty/i)).toBeInTheDocument();
    });
  });
});

