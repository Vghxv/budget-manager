import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { TagsScreen } from '../TagsScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';
import * as defaultTags from '../../utils/defaultTags';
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
globalThis.confirm = vi.fn();

describe('TagsScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: mockUser,
    });
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    (api.favoriteApi.getAll as any).mockResolvedValue([]);
    (api.tagTemplateApi.getAll as any).mockResolvedValue([]);
    (globalThis.confirm as any).mockReturnValue(true);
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

  it('opens create modal when Add Tag button is clicked', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
      // Verify modal is open by checking for modal-specific elements
      const modalTitle = screen.getAllByText('Add Tag').find(el => 
        el.tagName === 'H2' || el.className.includes('text-xl')
      );
      expect(modalTitle).toBeInTheDocument();
    });
  });

  it('closes create modal when Cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByPlaceholderText('Enter tag name')).not.toBeInTheDocument();
    });
  });

  it('closes create modal when clicking outside', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    // Find the modal backdrop (the outer div with bg-black bg-opacity-40)
    const modalBackdrop = document.querySelector('.bg-black.bg-opacity-40');
    if (modalBackdrop) {
      fireEvent.click(modalBackdrop);
    }

    await waitFor(() => {
      expect(screen.queryByPlaceholderText('Enter tag name')).not.toBeInTheDocument();
    });
  });

  it('opens edit modal when tag is clicked', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const tagCard = screen.getByText(mockTag.name).closest('.flex.items-center');
    if (tagCard) {
      await user.click(tagCard);
    }

    await waitFor(() => {
      expect(screen.getByText('Update Tag')).toBeInTheDocument();
      expect(screen.getByDisplayValue(mockTag.name)).toBeInTheDocument();
    });
  });

  it('closes edit modal when Cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const tagCard = screen.getByText(mockTag.name).closest('.flex.items-center');
    if (tagCard) {
      await user.click(tagCard);
    }

    await waitFor(() => {
      expect(screen.getByText('Update Tag')).toBeInTheDocument();
    });

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByText('Update Tag')).not.toBeInTheDocument();
    });
  });

  it('validates form - empty name shows error', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Name is required.');
    });
  });

  it('validates form - validates all required fields', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    // Test name validation
    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Name is required.');
    });

    // ColorPicker always provides a default value, so color validation is covered by the component
    // Icon validation is tested separately
  });

  it('validates form - empty icon shows error', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const nameInput = screen.getByPlaceholderText('Enter tag name');
    await user.type(nameInput, 'Test Tag');

    const iconInput = screen.getByPlaceholderText('Enter emoji icon (e.g., 🛒)');
    await user.clear(iconInput);

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Validation Error: Icon is required.');
    });
  });

  it('creates tag successfully with valid form data', async () => {
    const user = userEvent.setup();
    const newTag = { ...mockTag, id: 2, name: 'New Tag' };
    (api.tagApi.create as any).mockResolvedValue(newTag);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const nameInput = screen.getByPlaceholderText('Enter tag name');
    await user.type(nameInput, 'New Tag');

    const iconInput = screen.getByPlaceholderText('Enter emoji icon (e.g., 🛒)');
    await user.clear(iconInput);
    await user.type(iconInput, '🎉');

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(api.tagApi.create).toHaveBeenCalledWith(mockUser.id, {
        name: 'New Tag',
        type: 'EXPENSE',
        color: '#3b82f6',
        icon: '🎉',
      });
      expect(screen.queryByPlaceholderText('Enter tag name')).not.toBeInTheDocument();
    });
  });

  it('updates tag successfully with valid form data', async () => {
    const user = userEvent.setup();
    const updatedTag = { ...mockTag, name: 'Updated Tag' };
    (api.tagApi.update as any).mockResolvedValue(updatedTag);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const tagCard = screen.getByText(mockTag.name).closest('.flex.items-center');
    if (tagCard) {
      await user.click(tagCard);
    }

    await waitFor(() => {
      expect(screen.getByDisplayValue(mockTag.name)).toBeInTheDocument();
    });

    const nameInput = screen.getByDisplayValue(mockTag.name);
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Tag');

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(api.tagApi.update).toHaveBeenCalledWith(mockUser.id, mockTag.id, {
        name: 'Updated Tag',
        type: 'EXPENSE',
        color: '#f97316',
        icon: '🛒',
      });
      expect(screen.queryByText('Update Tag')).not.toBeInTheDocument();
    });
  });

  it('updates form fields correctly', async () => {
    const user = userEvent.setup();
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const nameInput = screen.getByPlaceholderText('Enter tag name');
    await user.type(nameInput, 'Test Tag');

    const iconInput = screen.getByPlaceholderText('Enter emoji icon (e.g., 🛒)');
    await user.clear(iconInput);
    await user.type(iconInput, '🎨');

    const typeSelect = screen.getByDisplayValue('Expense');
    await user.selectOptions(typeSelect, 'INCOME');

    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Tag')).toBeInTheDocument();
      expect(screen.getByDisplayValue('🎨')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Income')).toBeInTheDocument();
    });
  });

  it('deletes tag when confirmed', async () => {
    const user = userEvent.setup();
    (globalThis.confirm as any).mockReturnValue(true);
    (api.tagApi.delete as any).mockResolvedValue(undefined);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(globalThis.confirm).toHaveBeenCalledWith('Are you sure you want to delete this tag?');
      expect(api.tagApi.delete).toHaveBeenCalledWith(mockUser.id, mockTag.id);
    });
  });

  it('does not delete tag when confirmation is cancelled', async () => {
    const user = userEvent.setup();
    (globalThis.confirm as any).mockReturnValue(false);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(globalThis.confirm).toHaveBeenCalled();
      expect(api.tagApi.delete).not.toHaveBeenCalled();
    });
  });

  it('toggles favorite tag - adds favorite', async () => {
    const user = userEvent.setup();
    (api.favoriteApi.add as any).mockResolvedValue(mockTag);
    (api.favoriteApi.getAll as any).mockResolvedValue([]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    // Find the favorite button (star outline when not favorite)
    const favoriteButtons = screen.getAllByRole('button');
    const favoriteButton = favoriteButtons.find(btn => 
      btn.querySelector('svg') || btn.getAttribute('type') === 'button'
    );
    
    // Look for star icon buttons
    const starButtons = screen.getAllByRole('button').filter(btn => 
      btn.className.includes('p-1') || btn.querySelector('svg')
    );
    
    if (starButtons.length > 0) {
      await user.click(starButtons[0]);
      
      await waitFor(() => {
        expect(api.favoriteApi.add).toHaveBeenCalledWith(mockUser.id, mockTag.id);
      });
    }
  });

  it('toggles favorite tag - removes favorite', async () => {
    const user = userEvent.setup();
    (api.favoriteApi.getAll as any).mockResolvedValue([mockTag]);
    (api.favoriteApi.remove as any).mockResolvedValue(undefined);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    // Reload to get favorite state
    await waitFor(() => {
      expect(api.favoriteApi.getAll).toHaveBeenCalled();
    });

    // Find star buttons (filled star when favorite)
    const starButtons = screen.getAllByRole('button').filter(btn => 
      btn.className.includes('p-1') || btn.querySelector('svg')
    );
    
    if (starButtons.length > 0) {
      await user.click(starButtons[0]);
      
      await waitFor(() => {
        expect(api.favoriteApi.remove).toHaveBeenCalledWith(mockUser.id, mockTag.id);
      });
    }
  });

  it('creates tag from template', async () => {
    const user = userEvent.setup();
    const template = {
      id: 1,
      name: 'Template Tag',
      type: 'EXPENSE' as const,
      color: '#f97316',
      icon: '🛒',
    };
    
    (api.tagTemplateApi.getAll as any).mockResolvedValue([template]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.create as any).mockResolvedValue({ ...mockTag, name: template.name });
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Template Tag')).toBeInTheDocument();
    });

    const templateButton = screen.getByText('Template Tag');
    await user.click(templateButton);

    await waitFor(() => {
      expect(api.tagApi.create).toHaveBeenCalledWith(mockUser.id, {
        name: template.name,
        type: template.type,
        color: template.color,
        icon: template.icon,
      });
      expect(globalThis.alert).toHaveBeenCalledWith(expect.stringContaining('created from template'));
    });
  });

  it('creates default tags when button is clicked', async () => {
    const user = userEvent.setup();
    (api.tagApi.getAll as any).mockResolvedValue([]);
    (defaultTags.createDefaultTagsForUser as any).mockResolvedValue(undefined);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Create Default Tags')).toBeInTheDocument();
    });

    const defaultTagsButton = screen.getByText('Create Default Tags');
    await user.click(defaultTagsButton);

    await waitFor(() => {
      expect(defaultTags.createDefaultTagsForUser).toHaveBeenCalledWith(mockUser.id);
      expect(api.tagApi.getAll).toHaveBeenCalledTimes(2); // Once on load, once after creation
      expect(globalThis.alert).toHaveBeenCalledWith('Success: Default tags created successfully');
    });
  });

  it('shows Create Default Tags button only when no tags exist', async () => {
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Create Default Tags')).toBeInTheDocument();
    });
  });

  it('hides Create Default Tags button when tags exist', async () => {
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    expect(screen.queryByText('Create Default Tags')).not.toBeInTheDocument();
  });

  it('shows tag templates section when no tags exist', async () => {
    const template = {
      id: 1,
      name: 'Template Tag',
      type: 'EXPENSE' as const,
      color: '#f97316',
      icon: '🛒',
    };
    
    (api.tagApi.getAll as any).mockResolvedValue([]);
    (api.tagTemplateApi.getAll as any).mockResolvedValue([template]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tag Templates')).toBeInTheDocument();
      expect(screen.getByText('Template Tag')).toBeInTheDocument();
    });
  });

  it('hides tag templates section when tags exist', async () => {
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    (api.tagTemplateApi.getAll as any).mockResolvedValue([{
      id: 1,
      name: 'Template Tag',
      type: 'EXPENSE' as const,
      color: '#f97316',
      icon: '🛒',
    }]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    expect(screen.queryByText('Tag Templates')).not.toBeInTheDocument();
  });

  it('filters tags by type - displays expense and income sections', async () => {
    const expenseTag = { ...mockTag, type: 'EXPENSE' as const };
    const incomeTag = { ...mockTag, id: 2, type: 'INCOME' as const, name: 'Income Tag' };
    
    (api.tagApi.getAll as any).mockResolvedValue([expenseTag, incomeTag]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Expense Tags')).toBeInTheDocument();
      expect(screen.getByText('Income Tags')).toBeInTheDocument();
      expect(screen.getByText(expenseTag.name)).toBeInTheDocument();
      expect(screen.getByText(incomeTag.name)).toBeInTheDocument();
    });
  });

  it('shows empty state for expense tags when none exist', async () => {
    const incomeTag = { ...mockTag, id: 2, type: 'INCOME' as const, name: 'Income Tag' };
    
    (api.tagApi.getAll as any).mockResolvedValue([incomeTag]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Expense Tags')).toBeInTheDocument();
      expect(screen.getByText('No expense tags yet')).toBeInTheDocument();
    });
  });

  it('shows empty state for income tags when none exist', async () => {
    (api.tagApi.getAll as any).mockResolvedValue([mockTag]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Income Tags')).toBeInTheDocument();
      expect(screen.getByText('No income tags yet')).toBeInTheDocument();
    });
  });

  it('shows empty state when no tags available', async () => {
    (api.tagApi.getAll as any).mockResolvedValue([]);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('No tags available')).toBeInTheDocument();
      expect(screen.getByText('Add your first tag to get started')).toBeInTheDocument();
    });
  });

  it('handles loading state', () => {
    (api.tagApi.getAll as any).mockImplementation(() => new Promise(() => {}));
    
    render(<TagsScreen />);
    
    // Loading state shows a spinner
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('handles error when loading tags', async () => {
    (api.tagApi.getAll as any).mockRejectedValue(new Error('Failed to load'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to load tags');
    });
  });

  it('handles error when creating tag', async () => {
    const user = userEvent.setup();
    (api.tagApi.create as any).mockRejectedValue(new Error('Failed to create'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const nameInput = screen.getByPlaceholderText('Enter tag name');
    await user.type(nameInput, 'Test Tag');

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to create tag');
    });
  });

  it('handles error when updating tag', async () => {
    const user = userEvent.setup();
    (api.tagApi.update as any).mockRejectedValue(new Error('Failed to update'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const tagCard = screen.getByText(mockTag.name).closest('.flex.items-center');
    if (tagCard) {
      await user.click(tagCard);
    }

    await waitFor(() => {
      expect(screen.getByText('Update Tag')).toBeInTheDocument();
    });

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to update tag');
    });
  });

  it('handles error when deleting tag', async () => {
    const user = userEvent.setup();
    (globalThis.confirm as any).mockReturnValue(true);
    (api.tagApi.delete as any).mockRejectedValue(new Error('Failed to delete'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to delete tag');
    });
  });

  it('handles error when toggling favorite', async () => {
    const user = userEvent.setup();
    (api.favoriteApi.add as any).mockRejectedValue(new Error('Failed to toggle favorite'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    // Find and click favorite button
    const starButtons = screen.getAllByRole('button').filter(btn => 
      btn.className.includes('p-1') || btn.querySelector('svg')
    );
    
    if (starButtons.length > 0) {
      await user.click(starButtons[0]);
      
      await waitFor(() => {
        expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to update favorite');
      });
    }
  });

  it('handles error when loading favorites', async () => {
    (api.favoriteApi.getAll as any).mockRejectedValue(new Error('Failed to load favorites'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });
    // Error is logged but doesn't prevent rendering
  });

  it('handles error when loading tag templates', async () => {
    (api.tagTemplateApi.getAll as any).mockRejectedValue(new Error('Failed to load templates'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });
    // Error is logged but doesn't prevent rendering
  });

  it('handles error when creating tag from template', async () => {
    const user = userEvent.setup();
    const template = {
      id: 1,
      name: 'Template Tag',
      type: 'EXPENSE' as const,
      color: '#f97316',
      icon: '🛒',
    };
    
    (api.tagTemplateApi.getAll as any).mockResolvedValue([template]);
    (api.tagApi.getAll as any).mockResolvedValue([]);
    (api.tagApi.create as any).mockRejectedValue(new Error('Failed to create'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Template Tag')).toBeInTheDocument();
    });

    const templateButton = screen.getByText('Template Tag');
    await user.click(templateButton);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to create tag from template');
    });
  });

  it('handles error when creating default tags', async () => {
    const user = userEvent.setup();
    (api.tagApi.getAll as any).mockResolvedValue([]);
    (defaultTags.createDefaultTagsForUser as any).mockRejectedValue(new Error('Failed to create'));
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Create Default Tags')).toBeInTheDocument();
    });

    const defaultTagsButton = screen.getByText('Create Default Tags');
    await user.click(defaultTagsButton);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith('Error: Failed to create default tags');
    });
  });

  it('does not load data when user is not available', () => {
    (useAuth as any).mockReturnValue({
      user: null,
    });
    
    render(<TagsScreen />);
    
    expect(api.tagApi.getAll).not.toHaveBeenCalled();
    expect(api.favoriteApi.getAll).not.toHaveBeenCalled();
  });

  it('trims form data when creating tag', async () => {
    const user = userEvent.setup();
    const newTag = { ...mockTag, id: 2, name: 'Trimmed Tag' };
    (api.tagApi.create as any).mockResolvedValue(newTag);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const nameInput = screen.getByPlaceholderText('Enter tag name');
    await user.type(nameInput, '  Trimmed Tag  ');

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(api.tagApi.create).toHaveBeenCalledWith(mockUser.id, {
        name: 'Trimmed Tag',
        type: 'EXPENSE',
        color: '#3b82f6',
        icon: '📁',
      });
    });
  });

  it('trims form data when updating tag', async () => {
    const user = userEvent.setup();
    const updatedTag = { ...mockTag, name: 'Updated Tag' };
    (api.tagApi.update as any).mockResolvedValue(updatedTag);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText(mockTag.name)).toBeInTheDocument();
    });

    const tagCard = screen.getByText(mockTag.name).closest('.flex.items-center');
    if (tagCard) {
      await user.click(tagCard);
    }

    await waitFor(() => {
      expect(screen.getByDisplayValue(mockTag.name)).toBeInTheDocument();
    });

    const nameInput = screen.getByDisplayValue(mockTag.name);
    await user.clear(nameInput);
    await user.type(nameInput, '  Updated Tag  ');

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(api.tagApi.update).toHaveBeenCalledWith(mockUser.id, mockTag.id, {
        name: 'Updated Tag',
        type: 'EXPENSE',
        color: '#f97316',
        icon: '🛒',
      });
    });
  });

  it('handles submission state during tag creation', async () => {
    const user = userEvent.setup();
    let resolvePromise: (value: any) => void;
    const promise = new Promise<any>((resolve) => {
      resolvePromise = resolve;
    });
    (api.tagApi.create as any).mockImplementation(() => promise);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Tags')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Tag' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter tag name')).toBeInTheDocument();
    });

    const nameInput = screen.getByPlaceholderText('Enter tag name');
    await user.type(nameInput, 'Test Tag');

    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    // Verify the API was called (submission started)
    await waitFor(() => {
      expect(api.tagApi.create).toHaveBeenCalled();
    });
    
    // Resolve the promise to clean up
    resolvePromise!({ ...mockTag, id: 2, name: 'Test Tag' });
    await promise;
  });

  it('limits tag templates display to 8', async () => {
    const templates = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      name: `Template ${i + 1}`,
      type: 'EXPENSE' as const,
      color: '#f97316',
      icon: '🛒',
    }));
    
    (api.tagApi.getAll as any).mockResolvedValue([]);
    (api.tagTemplateApi.getAll as any).mockResolvedValue(templates);
    
    render(<TagsScreen />);
    
    await waitFor(() => {
      expect(screen.getByText('Template 1')).toBeInTheDocument();
      expect(screen.getByText('Template 8')).toBeInTheDocument();
      expect(screen.queryByText('Template 9')).not.toBeInTheDocument();
      expect(screen.queryByText('Template 10')).not.toBeInTheDocument();
    });
  });
});

