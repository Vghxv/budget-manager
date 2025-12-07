import React, { useState, useEffect } from 'react';
import { IoStar, IoStarOutline } from 'react-icons/io5';
import { Button, Card, Input, ColorPicker } from '../components';
import { useAuth } from '../context/AuthContext';
import { tagApi, favoriteApi, tagTemplateApi } from '../services/api';
import type { Tag, TagTemplate } from '../types';
import { createDefaultTagsForUser } from '../utils/defaultTags';

export const TagsScreen: React.FC = () => {
  const { user } = useAuth();
  const [tags, setTags] = useState<Tag[]>([]);
  const [favoriteTags, setFavoriteTags] = useState<Tag[]>([]);
  const [tagTemplates, setTagTemplates] = useState<TagTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const [submitting, setSubmitting] = useState(false);

  type TagFormState = {
    name: string;
    type: 'EXPENSE' | 'INCOME';
    color: string;
    icon: string;
  };

  const [formData, setFormData] = useState<TagFormState>({
    name: '',
    type: 'EXPENSE',
    color: '#3b82f6',
    icon: '📁',
  });

  useEffect(() => {
    if (user) {
      loadTags();
      loadFavorites();
      loadTagTemplates();
    }
  }, [user]);

  const loadTags = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await tagApi.getAll(user.id);
      setTags(data);
    } catch (error) {
      console.error('Error loading tags:', error);
      window.alert('Error: Failed to load tags');
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    if (!user) return;
    try {
      const favorites = await favoriteApi.getAll(user.id);
      setFavoriteTags(favorites);
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const loadTagTemplates = async () => {
    try {
      const templates = await tagTemplateApi.getAll();
      setTagTemplates(templates);
    } catch (error) {
      console.error('Error loading tag templates:', error);
    }
  };

  const isFavorite = (tagId: number) => {
    return favoriteTags.some(t => t.id === tagId);
  };

  const toggleFavorite = async (tag: Tag) => {
    if (!user) return;
    
    try {
      if (isFavorite(tag.id)) {
        await favoriteApi.remove(user.id, tag.id);
      } else {
        await favoriteApi.add(user.id, tag.id);
      }
      await loadFavorites();
    } catch (error) {
      console.error('Error toggling favorite:', error);
      window.alert('Error: Failed to update favorite');
    }
  };

  const createFromTemplate = async (template: TagTemplate) => {
    if (!user) return;

    try {
      setSubmitting(true);
      const newTag = await tagApi.create(user.id, {
        name: template.name,
        type: template.type,
        color: template.color,
        icon: template.icon,
      });
      setTags(prev => [newTag, ...prev]);
      window.alert(`Success: Tag "${template.name}" created from template`);
    } catch (error) {
      console.error('Error creating tag from template:', error);
      window.alert('Error: Failed to create tag from template');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateDefaultTags = async () => {
    if (!user) return;

    try {
      setSubmitting(true);
      await createDefaultTagsForUser(user.id);
      await loadTags();
      window.alert('Success: Default tags created successfully');
    } catch (error) {
      console.error('Error creating default tags:', error);
      window.alert('Error: Failed to create default tags');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = (overrides?: Partial<TagFormState>) => {
    setFormData({
      name: '',
      type: 'EXPENSE',
      color: '#3b82f6',
      icon: '📁',
      ...overrides,
    });
  };

  const openCreateModal = () => {
    resetForm();
    setCreateModalVisible(true);
  };

  const closeCreateModal = () => {
    setCreateModalVisible(false);
  };

  const openEditModal = (tag: Tag) => {
    setSelectedTag(tag);
    resetForm({
      name: tag.name,
      type: tag.type,
      color: tag.color,
      icon: tag.icon,
    });
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedTag(null);
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      window.alert('Validation Error: Name is required.');
      return false;
    }
    if (!formData.color.trim()) {
      window.alert('Validation Error: Color is required.');
      return false;
    }
    if (!formData.icon.trim()) {
      window.alert('Validation Error: Icon is required.');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!user || !validateForm()) return;

    try {
      setSubmitting(true);
      const newTag = await tagApi.create(user.id, {
        name: formData.name.trim(),
        type: formData.type,
        color: formData.color.trim(),
        icon: formData.icon.trim(),
      });
      setTags(prev => [newTag, ...prev]);
      closeCreateModal();
    } catch (error) {
      console.error('Error creating tag:', error);
      window.alert('Error: Failed to create tag');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!user || !selectedTag) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const updatedTag = await tagApi.update(user.id, selectedTag.id, {
        name: formData.name.trim(),
        type: formData.type,
        color: formData.color.trim(),
        icon: formData.icon.trim(),
      });
      setTags(prev =>
        prev.map(tag =>
          tag.id === updatedTag.id ? updatedTag : tag
        )
      );
      closeEditModal();
    } catch (error) {
      console.error('Error updating tag:', error);
      window.alert('Error: Failed to update tag');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!user) return;
    if (window.confirm('Are you sure you want to delete this tag?')) {
      try {
        await tagApi.delete(user.id, id);
        setTags(tags.filter(t => t.id !== id));
      } catch (error) {
        window.alert('Error: Failed to delete tag');
      }
    }
  };

  const getTypeLabel = (type: 'EXPENSE' | 'INCOME') =>
    type === 'EXPENSE' ? 'Expense' : 'Income';


  const renderFormModal = (
    title: string,
    visible: boolean,
    onClose: () => void,
    onSubmit: () => void
  ) => {
    if (!visible) return null;

    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-6"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-xl p-5 max-w-md w-full max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
          <div className="overflow-y-auto max-h-[360px] mb-4 pr-2">
            <Input
              label="Name"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="Enter tag name"
            />
            <Input
              label="Icon"
              value={formData.icon}
              onChangeText={(text) => setFormData(prev => ({ ...prev, icon: text }))}
              placeholder="Enter emoji icon (e.g., 🛒)"
            />
            <ColorPicker
              label="Color"
              value={formData.color}
              onColorChange={(color) => setFormData(prev => ({ ...prev, color }))}
            />

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2 text-gray-700">Type</label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData(prev => ({ ...prev, type: e.target.value as 'EXPENSE' | 'INCOME' }))
                }
                className="w-full px-4 py-3.5 border border-gray-300 rounded-lg text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <div className="flex-1">
              <Button
                title="Cancel"
                onPress={onClose}
                variant="secondary"
                disabled={submitting}
              />
            </div>
            <div className="flex-1">
              <Button
                title="Save"
                onPress={onSubmit}
                loading={submitting}
                disabled={submitting}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <svg
          className="animate-spin h-12 w-12 text-blue-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>
    );
  }

  const expenseTags = tags.filter(t => t.type === 'EXPENSE');
  const incomeTags = tags.filter(t => t.type === 'INCOME');

  return (
    <div className="flex-1 bg-slate-50 flex flex-col">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 shadow-md">
        <h1 className="text-4xl font-bold text-white mb-2">Tags</h1>
        <p className="text-base text-slate-300">Organize your transactions with custom tags</p>
      </div>

      <div className="flex-1 overflow-auto p-5">
        <div className="flex gap-2 mb-4">
          <Button
            title="Add Tag"
            onPress={openCreateModal}
          />
          {tags.length === 0 && (
            <div className="flex-1">
              <Button
                title="Create Default Tags"
                onPress={handleCreateDefaultTags}
                variant="secondary"
                loading={submitting}
                disabled={submitting}
              />
            </div>
          )}
        </div>

        {tags.length === 0 && tagTemplates.length > 0 && (
          <Card>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Tag Templates</h2>
            <p className="text-sm text-gray-600 mb-3">
              Create tags from templates to get started, or use "Create Default Tags" above
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {tagTemplates.slice(0, 8).map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => createFromTemplate(template)}
                  disabled={submitting}
                  className="flex items-center py-2 px-3 rounded-full border-2 bg-white"
                  style={{ borderColor: template.color }}
                >
                  <span className="text-base mr-1.5">{template.icon}</span>
                  <span className="text-sm font-medium text-gray-800">{template.name}</span>
                </button>
              ))}
            </div>
          </Card>
        )}

        <h2 className="text-xl font-semibold text-gray-800 mt-4 mb-3">Expense Tags</h2>
        {expenseTags.length === 0 ? (
          <Card>
            <p className="text-center text-gray-400 text-base mb-2">No expense tags yet</p>
          </Card>
        ) : (
          expenseTags.map((tag) => (
            <Card key={tag.id}>
              <div className="flex items-center">
                <div
                  onClick={() => openEditModal(tag)}
                  className="flex items-center flex-1 mr-4 hover:opacity-70 transition-opacity cursor-pointer"
                >
                  <div className="flex items-center flex-1">
                    <div
                      className="w-10 h-10 rounded-full mr-4 flex items-center justify-center"
                      style={{ backgroundColor: tag.color }}
                    >
                      <span className="text-lg">{tag.icon}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-semibold text-gray-800">{tag.name}</p>
                        {user && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(tag);
                            }}
                            className="p-1 ml-2"
                          >
                            {isFavorite(tag.id) ? (
                              <IoStar className="text-yellow-400" size={20} />
                            ) : (
                              <IoStarOutline className="text-gray-400" size={20} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(tag.id)}
                    variant="danger"
                  />
                </div>
              </div>
            </Card>
          ))
        )}

        <h2 className="text-xl font-semibold text-gray-800 mt-4 mb-3">Income Tags</h2>
        {incomeTags.length === 0 ? (
          <Card>
            <p className="text-center text-gray-400 text-base mb-2">No income tags yet</p>
          </Card>
        ) : (
          incomeTags.map((tag) => (
            <Card key={tag.id}>
              <div className="flex items-center">
                <div
                  onClick={() => openEditModal(tag)}
                  className="flex items-center flex-1 mr-4 hover:opacity-70 transition-opacity cursor-pointer"
                >
                  <div className="flex items-center flex-1">
                    <div
                      className="w-10 h-10 rounded-full mr-4 flex items-center justify-center"
                      style={{ backgroundColor: tag.color }}
                    >
                      <span className="text-lg">{tag.icon}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-semibold text-gray-800">{tag.name}</p>
                        {user && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(tag);
                            }}
                            className="p-1 ml-2"
                          >
                            {isFavorite(tag.id) ? (
                              <IoStar className="text-yellow-400" size={20} />
                            ) : (
                              <IoStarOutline className="text-gray-400" size={20} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(tag.id)}
                    variant="danger"
                  />
                </div>
              </div>
            </Card>
          ))
        )}

        {tags.length === 0 && (
          <Card>
            <p className="text-center text-gray-400 text-base mb-2">No tags available</p>
            <p className="text-center text-gray-400 text-sm">Add your first tag to get started</p>
          </Card>
        )}
      </div>
      {renderFormModal('Add Tag', isCreateModalVisible, closeCreateModal, handleCreate)}
      {renderFormModal('Update Tag', isEditModalVisible, closeEditModal, handleUpdate)}
    </div>
  );
};

