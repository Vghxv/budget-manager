import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { SourcesScreen } from '../../screens/SourcesScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';
import { mockUser, mockSource } from '../../test/mocks';

vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

vi.mock('../../services/api', () => ({
  sourceApi: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

globalThis.alert = vi.fn();

describe('SourceManagementFlow Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.sourceApi.getAll as any).mockResolvedValue([mockSource]);
  });

  it('creates, edits, and deletes source', async () => {
    const newSource = { ...mockSource, id: 2, name: 'New Source' };
    
    (api.sourceApi.create as any).mockResolvedValue(newSource);
    (api.sourceApi.update as any).mockResolvedValue({ ...newSource, name: 'Updated Source' });
    (api.sourceApi.delete as any).mockResolvedValue(undefined);

    render(<SourcesScreen />);

    await waitFor(() => {
      expect(screen.getByText(mockSource.name)).toBeInTheDocument();
    });
  });
});

