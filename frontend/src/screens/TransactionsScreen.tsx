import React, { useState, useEffect, useMemo } from 'react';
import { Button, Card, Input } from '../components';
import { useAuth } from '../context/AuthContext';
import { transactionApi, tagApi, sourceApi, favoriteApi } from '../services/api';
import type { Transaction, Tag, Source } from '../types';

export const TransactionsScreen: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [favoriteTags, setFavoriteTags] = useState<Tag[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [originalFormData, setOriginalFormData] = useState<TransactionFormState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTagFilters, setSelectedTagFilters] = useState<number[]>([]);
  const [selectedSourceFilters, setSelectedSourceFilters] = useState<number[]>([]);

  type TransactionFormState = {
    title: string;
    description: string;
    amount: string;
    date: string;
    type: 'EXPENSE' | 'INCOME';
    tagIds: number[];
    sourceId: string;
  };

  const [formData, setFormData] = useState<TransactionFormState>({
    title: '',
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    type: 'EXPENSE',
    tagIds: [],
    sourceId: '',
  });

  const defaultSourceId = useMemo(
    () => (sources.length > 0 ? String(sources[0].id) : ''),
    [sources]
  );

  const canManageTransactions = tags.length > 0 && sources.length > 0;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const [transactionsData, tagsData, sourcesData, favoritesData] = await Promise.all([
        transactionApi.getAll(user.id),
        tagApi.getAll(user.id),
        sourceApi.getAll(user.id),
        favoriteApi.getAll(user.id),
      ]);
      
      // Normalize transactions to ensure tagIds is always an array
      const normalizedTransactions = transactionsData.map(t => ({
        ...t,
        tagIds: Array.isArray(t.tagIds) ? t.tagIds : [],
      }));
      
      setTransactions(normalizedTransactions);
      setTags(tagsData);
      setSources(sourcesData);
      setFavoriteTags(favoritesData);
    } catch (error) {
      console.error('Error loading transactions:', error);
      window.alert('Error: Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = (overrides?: Partial<TransactionFormState>) => {
    try {
      const finalSourceId = (overrides?.sourceId !== undefined && overrides.sourceId !== null) 
        ? overrides.sourceId 
        : defaultSourceId;
      setFormData({
        title: '',
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        type: 'EXPENSE',
        tagIds: [],
        ...overrides,
        sourceId: finalSourceId,
      });
    } catch (error) {
      console.error('Error resetting form:', error);
      // Fallback to safe defaults
      setFormData({
        title: '',
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        type: 'EXPENSE',
        tagIds: overrides?.tagIds ?? [],
        sourceId: defaultSourceId || '',
      });
    }
  };

  const openCreateModal = (initialTagIds?: number[]) => {
    try {
      if (!canManageTransactions) {
        window.alert('Unavailable: Please ensure you have at least one tag and one source before creating a transaction.');
        return;
      }
      resetForm({ tagIds: initialTagIds ?? [] });
      setCreateModalVisible(true);
    } catch (error) {
      console.error('Error opening create modal:', error);
      window.alert('Error: Failed to open transaction form. Please try again.');
    }
  };

  const closeCreateModal = () => {
    setCreateModalVisible(false);
  };

  const openEditModal = (transaction: Transaction) => {
    if (!canManageTransactions) {
      window.alert('Unavailable: Please ensure you have at least one tag and one source before updating a transaction.');
      return;
    }
    setSelectedTransaction(transaction);
    const initialFormData = {
      title: transaction.title || '',
      description: transaction.description || '',
      amount: transaction.amount.toString(),
      date: transaction.date ? transaction.date.substring(0, 10) : new Date().toISOString().split('T')[0],
      type: transaction.type,
      tagIds: transaction.tagIds || [],
      sourceId: String(transaction.sourceId),
    };
    setOriginalFormData(initialFormData);
    resetForm(initialFormData);
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedTransaction(null);
    setOriginalFormData(null);
  };

  const validateForm = () => {
    if (!formData.title || (typeof formData.title === 'string' && !formData.title.trim())) {
      window.alert('Validation Error: Title is required.');
      return false;
    }
    if (!formData.amount || !formData.amount.trim() || Number.isNaN(Number(formData.amount))) {
      window.alert('Validation Error: Amount must be a valid number.');
      return false;
    }
    if (!formData.date || !formData.date.trim()) {
      window.alert('Validation Error: Date is required.');
      return false;
    }
    if (!formData.tagIds || !Array.isArray(formData.tagIds) || formData.tagIds.length === 0) {
      window.alert('Validation Error: Please select at least one tag.');
      return false;
    }
    if (!formData.sourceId || !formData.sourceId.trim()) {
      window.alert('Validation Error: Please select a source.');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!user) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const newTransaction = await transactionApi.create({
        title: (formData.title || '').trim(),
        description: (formData.description || '').trim(),
        amount: Number(formData.amount),
        date: formData.date,
        type: formData.type,
        tagIds: formData.tagIds,
        sourceId: Number(formData.sourceId),
      });
      // Normalize the new transaction to ensure tagIds is always an array
      const normalizedTransaction = {
        ...newTransaction,
        tagIds: Array.isArray(newTransaction.tagIds) ? newTransaction.tagIds : [],
      };
      setTransactions(prev => [normalizedTransaction, ...prev]);
      closeCreateModal();
    } catch (error: any) {
      console.error('Error creating transaction:', error);
      // Extract detailed error message from backend
      let errorMessage = 'Error: Failed to create transaction';
      if (error?.response?.data) {
        const errorData = error.response.data;
        // Handle validation errors (field-specific)
        if (errorData.title) {
          errorMessage = `Validation Error: ${errorData.title}`;
        } else if (errorData.message) {
          errorMessage = `Error: ${errorData.message}`;
        } else if (typeof errorData === 'object') {
          // Multiple validation errors
          const fieldErrors = Object.entries(errorData)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(', ');
          errorMessage = `Validation Error: ${fieldErrors}`;
        }
      } else if (error?.message) {
        errorMessage = `Error: ${error.message}`;
      }
      window.alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedTransaction || !originalFormData) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      
      // Build update payload with only changed fields
      const updatePayload: Partial<{
        title: string;
        description: string;
        amount: number;
        date: string;
        tagIds: number[];
        sourceId: number;
      }> = {};

      // Compare and add only changed fields
      if (formData.title.trim() !== originalFormData.title.trim()) {
        updatePayload.title = formData.title.trim();
      }
      
      if (formData.description.trim() !== (originalFormData.description || '').trim()) {
        updatePayload.description = formData.description.trim();
      }
      
      if (Number(formData.amount) !== Number(originalFormData.amount)) {
        updatePayload.amount = Number(formData.amount);
      }
      
      if (formData.date !== originalFormData.date) {
        updatePayload.date = formData.date;
      }
      
      // Compare tagIds arrays
      const currentTagIds = [...(formData.tagIds || [])].sort();
      const originalTagIds = [...(originalFormData.tagIds || [])].sort();
      if (JSON.stringify(currentTagIds) !== JSON.stringify(originalTagIds)) {
        updatePayload.tagIds = formData.tagIds;
      }
      
      if (Number(formData.sourceId) !== Number(originalFormData.sourceId)) {
        updatePayload.sourceId = Number(formData.sourceId);
      }

      // Only make API call if there are changes
      if (Object.keys(updatePayload).length === 0) {
        window.alert('No changes detected.');
        closeEditModal();
        return;
      }

      const updatedTransaction = await transactionApi.update(selectedTransaction.id, updatePayload);
      // Normalize the updated transaction to ensure tagIds is always an array
      const normalizedUpdatedTransaction = {
        ...updatedTransaction,
        tagIds: Array.isArray(updatedTransaction.tagIds) ? updatedTransaction.tagIds : [],
      };
      setTransactions(prev =>
        prev.map(transaction =>
          transaction.id === normalizedUpdatedTransaction.id ? normalizedUpdatedTransaction : transaction
        )
      );
      closeEditModal();
    } catch (error: any) {
      console.error('Error updating transaction:', error);
      // Extract detailed error message from backend
      let errorMessage = 'Error: Failed to update transaction';
      if (error?.response?.data) {
        const errorData = error.response.data;
        // Handle validation errors (field-specific)
        if (errorData.title) {
          errorMessage = `Validation Error: ${errorData.title}`;
        } else if (errorData.message) {
          errorMessage = `Error: ${errorData.message}`;
        } else if (typeof errorData === 'object') {
          // Multiple validation errors
          const fieldErrors = Object.entries(errorData)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(', ');
          errorMessage = `Validation Error: ${fieldErrors}`;
        }
      } else if (error?.message) {
        errorMessage = `Error: ${error.message}`;
      }
      window.alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };
  const getTypeLabel = (type: 'EXPENSE' | 'INCOME') =>
    type === 'EXPENSE' ? 'Expense' : 'Income';

  const toggleTagSelection = (tagId: number) => {
    setFormData(prev => {
      const currentTagIds = Array.isArray(prev.tagIds) ? prev.tagIds : [];
      if (currentTagIds.includes(tagId)) {
        return { ...prev, tagIds: currentTagIds.filter(id => id !== tagId) };
      } else {
        return { ...prev, tagIds: [...currentTagIds, tagId] };
      }
    });
  };

  const isTagSelected = (tagId: number) => {
    return Array.isArray(formData.tagIds) && formData.tagIds.includes(tagId);
  };

  const getSourceLabel = (id: string) => {
    const source = sources.find(s => s.id === Number(id));
    return source ? source.name : 'Select source';
  };



  const renderFormModal = (
    title: string,
    visible: boolean,
    onClose: () => void,
    onSubmit: () => void,
    isEditMode: boolean = false
  ) => {
    if (!visible) return null;

    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-6"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-xl p-5 max-w-2xl w-full max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
          <div className="overflow-y-auto max-h-[60vh] mb-4 pr-2">
            <Input
              label="Title"
              value={formData.title}
              onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
              placeholder="Enter transaction title"
            />
            <Input
              label="Description"
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              placeholder="Enter transaction description (optional)"
            />
            <Input
              label="Amount"
              value={formData.amount}
              onChangeText={(text) => setFormData(prev => ({ ...prev, amount: text }))}
              placeholder="Enter amount"
              keyboardType="numeric"
            />
            <Input
              label="Date"
              value={formData.date}
              onChangeText={(text) => setFormData(prev => ({ ...prev, date: text }))}
              placeholder="YYYY-MM-DD"
            />

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2 text-gray-700">Type</label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData(prev => ({ ...prev, type: e.target.value as 'EXPENSE' | 'INCOME' }))
                }
                disabled={isEditMode}
                className={`w-full px-4 py-3.5 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isEditMode ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
                }`}
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
              {isEditMode && (
                <p className="text-xs text-gray-500 mt-1">Transaction type cannot be changed</p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2 text-gray-700">
                Tags {Array.isArray(formData.tagIds) && formData.tagIds.length > 0 && `(${formData.tagIds.length} selected)`}
              </label>
              {tags.length === 0 ? (
                <p className="text-sm text-gray-600">No tags available. Please create tags first.</p>
              ) : (
                <div className="mt-2">
                  {favoriteTags.length > 0 && (
                    <>
                      <p className="text-xs font-semibold text-gray-600 mb-2 mt-3">⭐ Favorites</p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {favoriteTags
                          .filter(t => t.type === formData.type)
                          .map(tag => (
                            <button
                              key={tag.id}
                              type="button"
                              onClick={() => toggleTagSelection(tag.id)}
                              className={`flex items-center py-2 px-3 rounded-full border-2 transition-colors ${
                                isTagSelected(tag.id)
                                  ? 'text-white font-semibold'
                                  : 'bg-white text-gray-800'
                              }`}
                              style={{
                                backgroundColor: isTagSelected(tag.id) ? tag.color : 'white',
                                borderColor: tag.color,
                              }}
                            >
                              <span className="text-sm mr-1.5">{tag.icon}</span>
                              <span className="text-sm">{tag.name}</span>
                            </button>
                          ))}
                      </div>
                    </>
                  )}
                  <p className="text-xs font-semibold text-gray-600 mb-2">
                    {formData.type === 'EXPENSE' ? 'Expense' : 'Income'} Tags
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {tags
                      .filter(t => t.type === formData.type && !favoriteTags.some(ft => ft.id === t.id))
                      .map(tag => (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleTagSelection(tag.id)}
                          className={`flex items-center py-2 px-3 rounded-full border-2 transition-colors ${
                            isTagSelected(tag.id)
                              ? 'text-white font-semibold'
                              : 'bg-white text-gray-800'
                          }`}
                          style={{
                            backgroundColor: isTagSelected(tag.id) ? tag.color : 'white',
                            borderColor: tag.color,
                          }}
                        >
                          <span className="text-sm mr-1.5">{tag.icon}</span>
                          <span className="text-sm">{tag.name}</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2 text-gray-700">Source</label>
              <select
                value={formData.sourceId || defaultSourceId}
                onChange={(e) =>
                  setFormData(prev => ({ ...prev, sourceId: String(e.target.value) }))
                }
                className="w-full px-4 py-3.5 border border-gray-300 rounded-lg text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={sources.length === 0}
              >
                {sources.length === 0 ? (
                  <option value="">No sources available</option>
                ) : (
                  sources.map(source => (
                    <option key={source.id} value={String(source.id)}>
                      {source.name}
                    </option>
                  ))
                )}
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


  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await transactionApi.delete(id);
        setTransactions(transactions.filter(t => t.id !== id));
      } catch (error) {
        window.alert('Error: Failed to delete transaction');
      }
    }
  };

  const toggleTagFilter = (tagId: number) => {
    setSelectedTagFilters(prev => {
      if (prev.includes(tagId)) {
        return prev.filter(id => id !== tagId);
      } else {
        return [...prev, tagId];
      }
    });
  };

  const toggleSourceFilter = (sourceId: number) => {
    setSelectedSourceFilters(prev => {
      if (prev.includes(sourceId)) {
        return prev.filter(id => id !== sourceId);
      } else {
        return [...prev, sourceId];
      }
    });
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(transaction => {
      const matchesTagFilter = selectedTagFilters.length === 0 || 
        (Array.isArray(transaction.tagIds) && transaction.tagIds.some(id => selectedTagFilters.includes(id)));
      const matchesSourceFilter = selectedSourceFilters.length === 0 || 
        selectedSourceFilters.includes(transaction.sourceId);
      return matchesTagFilter && matchesSourceFilter;
    });
  }, [transactions, selectedTagFilters, selectedSourceFilters]);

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

  return (
    <div className="flex-1 bg-gray-100 flex flex-col">
      <div className="bg-blue-600 p-6">
        <h1 className="text-3xl font-bold text-white">Transactions</h1>
      </div>

      <div className="flex-1 overflow-auto p-4">
        <div className="mb-4">
          <Button
            title="Add Transaction"
            onPress={openCreateModal}
            disabled={!canManageTransactions}
          />
        </div>
        {!canManageTransactions && (
          <div className="bg-blue-100 rounded-lg p-3 mb-4">
            <p className="text-blue-900 text-sm">
              Add at least one tag and one source before creating transactions.
            </p>
          </div>
        )}
        {favoriteTags.length > 0 && (
          <Card>
            <h2 className="text-base font-semibold text-gray-800 mb-3">⭐ Favorite Tags</h2>
            <div className="flex flex-wrap gap-2">
              {favoriteTags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => {
                    if (!isCreateModalVisible) {
                      openCreateModal([tag.id]);
                    } else {
                      toggleTagSelection(tag.id);
                    }
                  }}
                  className="flex items-center py-2 px-3 rounded-full border-2 bg-white"
                  style={{ borderColor: tag.color }}
                >
                  <span className="text-base mr-1.5">{tag.icon}</span>
                  <span className="text-sm font-medium text-gray-800">{tag.name}</span>
                </button>
              ))}
            </div>
          </Card>
        )}
        {selectedTagFilters.length > 0 && (
          <Card>
            <h2 className="text-base font-semibold text-gray-800 mb-3">Tag Filters</h2>
            <div className="flex flex-wrap gap-2">
              {selectedTagFilters.map(tagId => {
                const tag = tags.find(t => t.id === tagId);
                if (!tag) return null;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTagFilter(tag.id)}
                    className="flex items-center py-2 px-3 rounded-full border-2 bg-white"
                    style={{ borderColor: tag.color }}
                  >
                    <span className="text-sm mr-1.5">{tag.icon}</span>
                    <span className="text-sm font-medium text-gray-800">{tag.name}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
        {selectedSourceFilters.length > 0 && (
          <Card>
            <h2 className="text-base font-semibold text-gray-800 mb-3">Source Filters</h2>
            <div className="flex flex-wrap gap-2">
              {selectedSourceFilters.map(sourceId => {
                const source = sources.find(s => s.id === sourceId);
                if (!source) return null;
                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => toggleSourceFilter(source.id)}
                    className="flex items-center py-2 px-3 rounded-full border-2 border-green-500 bg-white"
                  >
                    <span className="text-sm mr-1.5">{source.icon || '💳'}</span>
                    <span className="text-sm font-medium text-gray-800">{source.name}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
        {filteredTransactions.length === 0 ? (
          <Card>
            <p className="text-lg font-semibold text-gray-600 text-center mb-2">
              {transactions.length === 0 
                ? 'No transactions yet' 
                : 'No transactions match the selected filters'}
            </p>
            <p className="text-sm text-gray-400 text-center">
              {transactions.length === 0 
                ? 'Add your first transaction to get started' 
                : 'Try adjusting your filters'}
            </p>
          </Card>
        ) : (
          filteredTransactions.map((transaction) => {
            const transactionTags = tags.filter(t => Array.isArray(transaction.tagIds) && transaction.tagIds.includes(t.id));
            const source = sources.find(s => s.id === transaction.sourceId);
            return (
              <Card key={transaction.id}>
                <div className="flex items-start">
                  <div className="flex-1 mr-4 text-left">
                    <h3
                      onClick={() => openEditModal(transaction)}
                      className="text-lg font-semibold text-gray-800 mb-1 hover:opacity-70 transition-opacity cursor-pointer"
                    >
                      {transaction.title}
                    </h3>
                    {transaction.description && (
                      <p className="text-sm text-gray-600 mb-1 line-clamp-2">
                        {transaction.description}
                      </p>
                    )}
                    <p className="text-sm text-gray-600 mb-2">
                      {new Date(transaction.date).toLocaleDateString()}
                    </p>
                    {transactionTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {transactionTags.map(tag => (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTagFilter(tag.id);
                            }}
                            className="flex items-center py-1 px-2 rounded-lg border bg-gray-50 text-xs hover:opacity-70 transition-opacity"
                            style={{ borderColor: tag.color }}
                          >
                            <span className="text-xs mr-1">{tag.icon}</span>
                            <span className="text-xs text-gray-700 font-medium">{tag.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {source && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSourceFilter(source.id);
                        }}
                        className="flex items-center py-1 px-2 bg-green-50 rounded text-xs mt-1 hover:opacity-70 transition-opacity"
                      >
                        <span className="text-xs mr-1">{source.icon || '💳'}</span>
                        <span className="text-xs text-green-800 font-medium">{source.name}</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col items-end">
                    <p
                      className={`text-lg font-bold ${
                        transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-500'
                      }`}
                    >
                      {transaction.type === 'INCOME' ? '+' : '-'}${transaction.amount.toFixed(2)}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDelete(transaction.id)}
                      className="mt-2 px-2 py-1 bg-red-500 text-white text-xs font-semibold rounded hover:bg-red-600 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
      {renderFormModal('Add Transaction', isCreateModalVisible, closeCreateModal, handleCreate, false)}
      {renderFormModal('Update Transaction', isEditModalVisible, closeEditModal, handleUpdate, true)}
    </div>
  );
};

