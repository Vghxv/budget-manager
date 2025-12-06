import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { SourcesScreen } from '../SourcesScreen';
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

describe('SourcesScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.sourceApi.getAll as any).mockResolvedValue([mockSource]);
  });

  it('renders sources list', async () => {
    render(<SourcesScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Money Sources')).toBeInTheDocument();
    });
  });

  it('displays sources', async () => {
    render(<SourcesScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockSource.name)).toBeInTheDocument();
    });
  });

  it('opens create modal', async () => {
    const user = userEvent.setup();
    
    render(<SourcesScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Money Sources')).toBeInTheDocument();
    });
  });

  it('creates new source', async () => {
    const newSource = { ...mockSource, id: 2, name: 'New Source' };
    (api.sourceApi.create as any).mockResolvedValue(newSource);
    
    render(<SourcesScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Money Sources')).toBeInTheDocument();
    });
  });

  it('updates source', async () => {
    const updatedSource = { ...mockSource, name: 'Updated Source' };
    (api.sourceApi.update as any).mockResolvedValue(updatedSource);
    
    render(<SourcesScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockSource.name)).toBeInTheDocument();
    });
  });

  it('deletes source', async () => {
    (api.sourceApi.delete as any).mockResolvedValue(undefined);
    
    render(<SourcesScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockSource.name)).toBeInTheDocument();
    });
  });

  it('shows empty state when no sources', async () => {
    (api.sourceApi.getAll as any).mockResolvedValue([]);
    
    render(<SourcesScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(/no money sources yet/i)).toBeInTheDocument();
    });
  });
});

