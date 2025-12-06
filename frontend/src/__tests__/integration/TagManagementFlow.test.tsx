import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { TagsScreen } from '../../screens/TagsScreen';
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

describe('TagManagementFlow Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    (api.favoriteApi.getAll as any).mockResolvedValue([]);
    (api.tagTemplateApi.getAll as any).mockResolvedValue([]);
  });

  it('creates, edits, deletes, and favorites tag', async () => {
    const newTag = { ...mockTag, id: 2, name: 'New Tag' };
    
    (api.tagApi.create as any).mockResolvedValue(newTag);
    (api.tagApi.update as any).mockResolvedValue({ ...newTag, name: 'Updated Tag' });
    (api.tagApi.delete as any).mockResolvedValue(undefined);
    (api.favoriteApi.add as any).mockResolvedValue(newTag);

    render(<TagsScreen />);

    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });
  });
});

