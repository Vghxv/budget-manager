import React, { useState, useEffect } from 'react';
import { Button, Card, Input, ColorPicker } from '../components';
import { useAuth } from '../context/AuthContext';
import { sourceApi } from '../services/api';
import type { Source } from '../types';

export const SourcesScreen: React.FC = () => {
  const { user } = useAuth();
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [selectedSource, setSelectedSource] = useState<Source | null>(null);
  const [submitting, setSubmitting] = useState(false);

  type SourceFormState = {
    name: string;
    icon: string;
    color: string;
  };

  const [formData, setFormData] = useState<SourceFormState>({
    name: '',
    icon: '💳',
    color: '#3b82f6',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const sourcesData = await sourceApi.getAll(user.id);
      setSources(sourcesData);
    } catch (error) {
      console.error('Error loading sources:', error);
      window.alert('Error: Failed to load money sources');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = (overrides?: Partial<SourceFormState>) => {
    setFormData({
      name: '',
      icon: '💳',
      color: '#3b82f6',
      ...overrides,
    });
  };

  const openCreateModal = () => {
    if (!user) return;
    resetForm();
    setCreateModalVisible(true);
  };

  const closeCreateModal = () => {
    setCreateModalVisible(false);
  };

  const openEditModal = (source: Source) => {
    if (!user) return;
    setSelectedSource(source);
    resetForm({
      name: source.name,
      icon: source.icon,
      color: source.color,
    });
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedSource(null);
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
    if (!user) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const newSource = await sourceApi.create(user.id, {
        name: formData.name.trim(),
        icon: formData.icon.trim(),
        color: formData.color.trim(),
      });
      setSources(prev => [newSource, ...prev]);
      closeCreateModal();
    } catch (error) {
      console.error('Error creating source:', error);
      window.alert('Error: Failed to create source');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedSource) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const updatedSource = await sourceApi.update(selectedSource.id, {
        name: formData.name.trim(),
        icon: formData.icon.trim(),
        color: formData.color.trim(),
      });
      setSources(prev =>
        prev.map(source =>
          source.id === updatedSource.id ? updatedSource : source
        )
      );
      closeEditModal();
    } catch (error) {
      console.error('Error updating source:', error);
      window.alert('Error: Failed to update source');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this money source?')) {
      try {
        await sourceApi.delete(id);
        setSources(sources.filter(s => s.id !== id));
      } catch (error) {
        window.alert('Error: Failed to delete source');
      }
    }
  };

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
          className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] flex flex-col shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="text-2xl font-bold text-slate-900 mb-5">{title}</h2>
          <div className="overflow-y-auto max-h-[360px] mb-4">
            <Input
              label="Name"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="Enter source name"
            />
            <Input
              label="Icon"
              value={formData.icon}
              onChangeText={(text) => setFormData(prev => ({ ...prev, icon: text }))}
              placeholder="Enter emoji icon (e.g., 💳)"
            />
            <ColorPicker
              label="Color"
              value={formData.color}
              onColorChange={(color) => setFormData(prev => ({ ...prev, color }))}
            />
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
      <div className="flex-1 flex items-center justify-center bg-slate-50">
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

  return (
    <div className="flex-1 bg-slate-50 flex flex-col">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 shadow-md">
        <h1 className="text-4xl font-bold text-white mb-2">Money Sources</h1>
        <p className="text-base text-slate-300">Manage your payment methods and accounts</p>
      </div>

      <div className="flex-1 overflow-auto p-4">
        <div className="mb-4">
          <Button
            title="Add Source"
            onPress={openCreateModal}
          />
        </div>

        {sources.length === 0 ? (
          <Card>
            <p className="text-lg font-bold text-slate-700 text-center mb-2">No money sources yet</p>
            <p className="text-sm text-gray-400 text-center">Add a source to track your transactions</p>
          </Card>
        ) : (
          sources.map((source) => (
            <Card key={source.id}>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => openEditModal(source)}
                  className="flex items-center justify-between flex-1 mr-4 hover:opacity-70 transition-opacity"
                >
                  <div className="flex items-center flex-1">
                    <span className="text-3xl mr-3">{source.icon}</span>
                    <div className="flex-1 text-left">
                      <p className="text-lg font-bold text-slate-800 mb-0.5 text-left">{source.name}</p>
                      <p className="text-xs text-gray-400 text-left">
                        Added {new Date(source.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div
                    className="w-6 h-6 rounded-full ml-3"
                    style={{ backgroundColor: source.color }}
                  />
                </button>
                <div className="flex-shrink-0">
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(source.id)}
                    variant="danger"
                  />
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
      {renderFormModal('Add Source', isCreateModalVisible, closeCreateModal, handleCreate)}
      {renderFormModal('Update Source', isEditModalVisible, closeEditModal, handleUpdate)}
    </div>
  );
};
