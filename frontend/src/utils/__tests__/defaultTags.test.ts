import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createDefaultTagsForUser } from '../defaultTags';
import * as api from '../../services/api';

vi.mock('../../services/api', () => ({
  tagApi: {
    create: vi.fn(),
  },
  tagTemplateApi: {
    getAll: vi.fn(),
  },
  setOnUnauthorized: vi.fn(),
}));

describe('createDefaultTagsForUser', () => {
  const originalWarn = console.warn;
  const originalError = console.error;

  beforeEach(() => {
    vi.clearAllMocks();
    // Suppress console warnings and errors during tests
    console.warn = vi.fn();
    console.error = vi.fn();
  });

  afterEach(() => {
    console.warn = originalWarn;
    console.error = originalError;
  });

  it('creates default tags from templates', async () => {
    const templates = [
      { id: 1, name: 'Tag 1', type: 'EXPENSE' as const, color: '#f97316', icon: '🛒' },
      { id: 2, name: 'Tag 2', type: 'EXPENSE' as const, color: '#ec4899', icon: '🍽️' },
    ];

    (api.tagTemplateApi.getAll as any).mockResolvedValue(templates);
    (api.tagApi.create as any).mockResolvedValue({ userId: 1, ...templates[0] });

    await createDefaultTagsForUser(1);

    expect(api.tagTemplateApi.getAll).toHaveBeenCalled();
    expect(api.tagApi.create).toHaveBeenCalledTimes(3);
  });

  it('handles errors gracefully', async () => {
    const templates = [
      { id: 1, name: 'Tag 1', type: 'EXPENSE' as const, color: '#f97316', icon: '🛒' },
    ];

    (api.tagTemplateApi.getAll as any).mockResolvedValue(templates);
    (api.tagApi.create as any).mockRejectedValue(new Error('Creation failed'));

    // Should not throw
    await expect(createDefaultTagsForUser(1)).resolves.not.toThrow();
  });

  it('only creates first 8 templates', async () => {
    const templates = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      name: `Tag ${i + 1}`,
      type: 'EXPENSE' as const,
      color: '#f97316',
      icon: '🛒',
    }));

    (api.tagTemplateApi.getAll as any).mockResolvedValue(templates);
    (api.tagApi.create as any).mockResolvedValue({ userId: 1, ...templates[0] });

    await createDefaultTagsForUser(1);

    expect(api.tagApi.create).toHaveBeenCalledTimes(9);
  });

  it('handles API errors without throwing', async () => {
    (api.tagTemplateApi.getAll as any).mockRejectedValue(new Error('API Error'));

    await expect(createDefaultTagsForUser(1)).resolves.not.toThrow();
  });
});

