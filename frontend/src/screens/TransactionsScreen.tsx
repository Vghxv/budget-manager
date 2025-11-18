import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  TouchableOpacity,
  Platform,
  ActionSheetIOS,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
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
  const [submitting, setSubmitting] = useState(false);
  const [selectedTagFilters, setSelectedTagFilters] = useState<number[]>([]);
  const [selectedSourceFilters, setSelectedSourceFilters] = useState<number[]>([]);
  const isIOS = Platform.OS === 'ios';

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
      
      setTransactions(transactionsData);
      setTags(tagsData);
      setSources(sourcesData);
      setFavoriteTags(favoritesData);
    } catch (error) {
      console.error('Error loading transactions:', error);
      Alert.alert('Error', 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = (overrides?: Partial<TransactionFormState>) => {
    setFormData({
      title: '',
      description: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      type: 'EXPENSE',
      tagIds: overrides?.tagIds ?? [],
      sourceId: overrides?.sourceId ?? defaultSourceId,
      ...overrides,
    });
  };

  const openCreateModal = () => {
    if (!canManageTransactions) {
      Alert.alert(
        'Unavailable',
        'Please ensure you have at least one tag and one source before creating a transaction.'
      );
      return;
    }
    resetForm();
    setCreateModalVisible(true);
  };

  const closeCreateModal = () => {
    setCreateModalVisible(false);
  };

  const openEditModal = (transaction: Transaction) => {
    if (!canManageTransactions) {
      Alert.alert(
        'Unavailable',
        'Please ensure you have at least one tag and one source before updating a transaction.'
      );
      return;
    }
    setSelectedTransaction(transaction);
    resetForm({
      title: transaction.title,
      description: transaction.description || '',
      amount: transaction.amount.toString(),
      date: transaction.date ? transaction.date.substring(0, 10) : new Date().toISOString().split('T')[0],
      type: transaction.type,
      tagIds: transaction.tagIds || [],
      sourceId: String(transaction.sourceId),
    });
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedTransaction(null);
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Validation Error', 'Title is required.');
      return false;
    }
    if (!formData.amount.trim() || Number.isNaN(Number(formData.amount))) {
      Alert.alert('Validation Error', 'Amount must be a valid number.');
      return false;
    }
    if (!formData.date.trim()) {
      Alert.alert('Validation Error', 'Date is required.');
      return false;
    }
    if (!formData.tagIds || formData.tagIds.length === 0) {
      Alert.alert('Validation Error', 'Please select at least one tag.');
      return false;
    }
    if (!formData.sourceId) {
      Alert.alert('Validation Error', 'Please select a source.');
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
        userId: user.id,
        title: formData.title.trim(),
        description: formData.description.trim(),
        amount: Number(formData.amount),
        date: formData.date,
        type: formData.type,
        tagIds: formData.tagIds,
        sourceId: Number(formData.sourceId),
      });
      setTransactions(prev => [newTransaction, ...prev]);
      closeCreateModal();
    } catch (error) {
      console.error('Error creating transaction:', error);
      Alert.alert('Error', 'Failed to create transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedTransaction) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const updatedTransaction = await transactionApi.update(selectedTransaction.id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        amount: Number(formData.amount),
        date: formData.date,
        type: formData.type,
        tagIds: formData.tagIds,
        sourceId: Number(formData.sourceId),
      });
      setTransactions(prev =>
        prev.map(transaction =>
          transaction.id === updatedTransaction.id ? updatedTransaction : transaction
        )
      );
      closeEditModal();
    } catch (error) {
      console.error('Error updating transaction:', error);
      Alert.alert('Error', 'Failed to update transaction');
    } finally {
      setSubmitting(false);
    }
  };
  const getTypeLabel = (type: 'EXPENSE' | 'INCOME') =>
    type === 'EXPENSE' ? 'Expense' : 'Income';

  const toggleTagSelection = (tagId: number) => {
    setFormData(prev => {
      const currentTagIds = prev.tagIds || [];
      if (currentTagIds.includes(tagId)) {
        return { ...prev, tagIds: currentTagIds.filter(id => id !== tagId) };
      } else {
        return { ...prev, tagIds: [...currentTagIds, tagId] };
      }
    });
  };

  const isTagSelected = (tagId: number) => {
    return formData.tagIds.includes(tagId);
  };

  const getSourceLabel = (id: string) => {
    const source = sources.find(s => s.id === Number(id));
    return source ? source.name : 'Select source';
  };

  const openTypeSelectorIOS = () => {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: 'Transaction Type',
        options: ['Expense', 'Income', 'Cancel'],
        cancelButtonIndex: 2,
      },
      (selectedIndex) => {
        if (selectedIndex === 0) {
          setFormData(prev => ({ ...prev, type: 'EXPENSE' }));
        } else if (selectedIndex === 1) {
          setFormData(prev => ({ ...prev, type: 'INCOME' }));
        }
      }
    );
  };


  const openSourceSelectorIOS = () => {
    if (sources.length === 0) {
      Alert.alert('No Sources', 'Please create a source first.');
      return;
    }
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: 'Source',
        options: [...sources.map(s => s.name), 'Cancel'],
        cancelButtonIndex: sources.length,
      },
      (selectedIndex) => {
        if (selectedIndex >= 0 && selectedIndex < sources.length) {
          setFormData(prev => ({ ...prev, sourceId: String(sources[selectedIndex].id) }));
        }
      }
    );
  };


  const renderFormModal = (
    title: string,
    visible: boolean,
    onClose: () => void,
    onSubmit: () => void
  ) => (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{title}</Text>
          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentContainer}>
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

            <View style={styles.pickerGroup}>
              <Text style={styles.pickerLabel}>Type</Text>
              {isIOS ? (
                <TouchableOpacity
                  style={styles.iosPickerField}
                  onPress={openTypeSelectorIOS}
                  activeOpacity={0.7}
                >
                  <Text style={styles.iosPickerValue}>{getTypeLabel(formData.type)}</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={formData.type}
                    onValueChange={(value) =>
                      setFormData(prev => ({ ...prev, type: value as 'EXPENSE' | 'INCOME' }))
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="Expense" value="EXPENSE" />
                    <Picker.Item label="Income" value="INCOME" />
                  </Picker>
                </View>
              )}
            </View>

            <View style={styles.pickerGroup}>
              <Text style={styles.pickerLabel}>Tags {formData.tagIds.length > 0 && `(${formData.tagIds.length} selected)`}</Text>
              {tags.length === 0 ? (
                <Text style={styles.helperText}>No tags available. Please create tags first.</Text>
              ) : (
                <View style={styles.tagsContainer}>
                  {favoriteTags.length > 0 && (
                    <>
                      <Text style={styles.tagsSectionLabel}>⭐ Favorites</Text>
                      <View style={styles.tagsRow}>
                        {favoriteTags
                          .filter(t => t.type === formData.type)
                          .map(tag => (
                            <TouchableOpacity
                              key={tag.id}
                              style={[
                                styles.tagChip,
                                isTagSelected(tag.id) && { backgroundColor: tag.color, borderColor: tag.color },
                                !isTagSelected(tag.id) && { borderColor: tag.color },
                              ]}
                              onPress={() => toggleTagSelection(tag.id)}
                            >
                              <Text style={styles.tagIcon}>{tag.icon}</Text>
                              <Text
                                style={[
                                  styles.tagName,
                                  isTagSelected(tag.id) && styles.tagNameSelected,
                                ]}
                              >
                                {tag.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                      </View>
                    </>
                  )}
                  <Text style={styles.tagsSectionLabel}>
                    {formData.type === 'EXPENSE' ? 'Expense' : 'Income'} Tags
                  </Text>
                  <View style={styles.tagsRow}>
                    {tags
                      .filter(t => t.type === formData.type && !favoriteTags.some(ft => ft.id === t.id))
                      .map(tag => (
                        <TouchableOpacity
                          key={tag.id}
                          style={[
                            styles.tagChip,
                            isTagSelected(tag.id) && { backgroundColor: tag.color, borderColor: tag.color },
                            !isTagSelected(tag.id) && { borderColor: tag.color },
                          ]}
                          onPress={() => toggleTagSelection(tag.id)}
                        >
                          <Text style={styles.tagIcon}>{tag.icon}</Text>
                          <Text
                            style={[
                              styles.tagName,
                              isTagSelected(tag.id) && styles.tagNameSelected,
                            ]}
                          >
                            {tag.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                  </View>
                </View>
              )}
            </View>

            <View style={styles.pickerGroup}>
              <Text style={styles.pickerLabel}>Source</Text>
              {isIOS ? (
                <TouchableOpacity
                  style={styles.iosPickerField}
                  onPress={openSourceSelectorIOS}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.iosPickerValue,
                      !formData.sourceId && styles.iosPickerPlaceholder,
                    ]}
                  >
                    {formData.sourceId
                      ? getSourceLabel(formData.sourceId)
                      : sources.length === 0
                        ? 'No sources available'
                        : 'Select source'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={formData.sourceId || defaultSourceId}
                    onValueChange={(value) =>
                      setFormData(prev => ({ ...prev, sourceId: String(value) }))
                    }
                    style={styles.picker}
                  >
                    {sources.length === 0 ? (
                      <Picker.Item label="No sources available" value="" enabled={false} />
                    ) : (
                      sources.map(source => (
                        <Picker.Item key={source.id} label={source.name} value={String(source.id)} />
                      ))
                    )}
                  </Picker>
                </View>
              )}
            </View>
          </ScrollView>
          <View style={styles.modalButtons}>
            <View style={styles.modalButton}>
              <Button
                title="Cancel"
                onPress={onClose}
                variant="secondary"
                disabled={submitting}
              />
            </View>
            <View style={styles.modalButton}>
              <Button
                title="Save"
                onPress={onSubmit}
                loading={submitting}
                disabled={submitting}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );


  const handleDelete = async (id: number) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await transactionApi.delete(id);
              setTransactions(transactions.filter(t => t.id !== id));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete transaction');
            }
          },
        },
      ]
    );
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
        transaction.tagIds.some(id => selectedTagFilters.includes(id));
      const matchesSourceFilter = selectedSourceFilters.length === 0 || 
        selectedSourceFilters.includes(transaction.sourceId);
      return matchesTagFilter && matchesSourceFilter;
    });
  }, [transactions, selectedTagFilters, selectedSourceFilters]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.actionsRow}>
          <Button
            title="Add Transaction"
            onPress={openCreateModal}
            disabled={!canManageTransactions}
          />
        </View>
        {!canManageTransactions && (
          <View style={styles.helperContainer}>
            <Text style={styles.helperText}>
              Add at least one tag and one source before creating transactions.
            </Text>
          </View>
        )}
        {favoriteTags.length > 0 && (
          <Card>
            <Text style={styles.favoritesTitle}>⭐ Favorite Tags</Text>
            <View style={styles.favoritesContainer}>
              {favoriteTags.map((tag) => (
                <TouchableOpacity
                  key={tag.id}
                  style={[styles.favoriteChip, { borderColor: tag.color }]}
                  onPress={() => {
                    toggleTagSelection(tag.id);
                    if (!isCreateModalVisible) {
                      openCreateModal();
                    }
                  }}
                >
                  <Text style={styles.favoriteIcon}>{tag.icon}</Text>
                  <Text style={styles.favoriteName}>{tag.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>
        )}
        {selectedTagFilters.length > 0 && (
          <Card>
            <Text style={styles.favoritesTitle}>Tag Filters</Text>
            <View style={styles.tagsContainer}>
              <View style={styles.tagsRow}>
                {selectedTagFilters.map(tagId => {
                  const tag = tags.find(t => t.id === tagId);
                  if (!tag) return null;
                  return (
                    <TouchableOpacity
                      key={tag.id}
                      style={[styles.tagChip, { borderColor: tag.color }]}
                      onPress={() => toggleTagFilter(tag.id)}
                    >
                      <Text style={styles.tagIcon}>{tag.icon}</Text>
                      <Text style={styles.tagName}>{tag.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </Card>
        )}
        {selectedSourceFilters.length > 0 && (
          <Card>
            <Text style={styles.favoritesTitle}>Source Filters</Text>
            <View style={styles.tagsContainer}>
              <View style={styles.tagsRow}>
                {selectedSourceFilters.map(sourceId => {
                  const source = sources.find(s => s.id === sourceId);
                  if (!source) return null;
                  return (
                    <TouchableOpacity
                      key={source.id}
                      style={[styles.sourceFilterChip]}
                      onPress={() => toggleSourceFilter(source.id)}
                    >
                      <Text style={styles.sourceFilterIcon}>{source.icon || '💳'}</Text>
                      <Text style={styles.sourceFilterName}>{source.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </Card>
        )}
        {filteredTransactions.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>
              {transactions.length === 0 
                ? 'No transactions yet' 
                : 'No transactions match the selected filters'}
            </Text>
            <Text style={styles.emptySubtext}>
              {transactions.length === 0 
                ? 'Add your first transaction to get started' 
                : 'Try adjusting your filters'}
            </Text>
          </Card>
        ) : (
          filteredTransactions.map((transaction) => {
            const transactionTags = tags.filter(t => transaction.tagIds.includes(t.id));
            const source = sources.find(s => s.id === transaction.sourceId);
            const isWeb = Platform.OS === 'web';
            return (
              <Card key={transaction.id}>
                <View style={isWeb ? styles.transactionRow : styles.transactionColumn}>
                  <View style={[styles.transactionHeader, isWeb && styles.transactionHeaderWeb]}>
                    <TouchableOpacity
                      style={styles.transactionInfo}
                      onPress={() => openEditModal(transaction)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.transactionTitle}>
                        {transaction.title}
                      </Text>
                      {transaction.description && (
                        <Text style={styles.transactionDescription} numberOfLines={2}>
                          {transaction.description}
                        </Text>
                      )}
                      <Text style={styles.transactionMeta}>
                        {new Date(transaction.date).toLocaleDateString()}
                      </Text>
                      {isWeb && transactionTags.length > 0 && (
                        <View style={styles.transactionTagsContainer}>
                          {transactionTags.map(tag => (
                            <TouchableOpacity
                              key={tag.id}
                              style={[styles.transactionTagChip, { borderColor: tag.color }]}
                              onPress={(e) => {
                                e.stopPropagation();
                                toggleTagFilter(tag.id);
                              }}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.transactionTagIcon}>{tag.icon}</Text>
                              <Text style={styles.transactionTagName}>{tag.name}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                      {isWeb && (
                        <TouchableOpacity
                          style={styles.sourceBadge}
                          onPress={(e) => {
                            e.stopPropagation();
                            if (source) toggleSourceFilter(source.id);
                          }}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.sourceIcon}>{source?.icon || '💳'}</Text>
                          <Text style={styles.sourceName}>{source?.name || 'Unknown Source'}</Text>
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                    <View style={styles.transactionRightSection}>
                      <Text
                        style={[
                          styles.transactionAmount,
                          transaction.type === 'INCOME' ? styles.incomeText : styles.expenseText,
                        ]}
                      >
                        {transaction.type === 'INCOME' ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </Text>
                      <TouchableOpacity
                        style={styles.deleteButtonInline}
                        onPress={() => handleDelete(transaction.id)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  {!isWeb && transactionTags.length > 0 && (
                    <View style={styles.transactionTagsContainer}>
                      {transactionTags.map(tag => (
                        <TouchableOpacity
                          key={tag.id}
                          style={[styles.transactionTagChip, { borderColor: tag.color }]}
                          onPress={() => toggleTagFilter(tag.id)}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.transactionTagIcon}>{tag.icon}</Text>
                          <Text style={styles.transactionTagName}>{tag.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  {!isWeb && (
                    <TouchableOpacity
                      style={styles.sourceBadge}
                      onPress={() => source && toggleSourceFilter(source.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.sourceIcon}>{source?.icon || '💳'}</Text>
                      <Text style={styles.sourceName}>{source?.name || 'Unknown Source'}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
      {renderFormModal('Add Transaction', isCreateModalVisible, closeCreateModal, handleCreate)}
      {renderFormModal('Update Transaction', isEditModalVisible, closeEditModal, handleUpdate)}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  header: {
    padding: 24,
    backgroundColor: '#3b82f6',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionColumn: {
    flexDirection: 'column',
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  transactionHeaderWeb: {
    flex: 1,
    marginBottom: 0,
    marginRight: 16,
  },
  transactionInfo: {
    flex: 1,
    minWidth: 0,
    marginRight: Platform.OS === 'web' ? 16 : 8,
  },
  transactionRightSection: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
  deleteButtonInline: {
    marginTop: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#ef4444',
    borderRadius: 4,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButtonWeb: {
    alignSelf: 'center',
  },
  deleteButtonMobile: {
    // No additional styling needed - spacing comes from transactionHeader marginBottom
  },
  transactionTitle: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  transactionDescription: {
    fontSize: Platform.OS === 'web' ? 14 : 12,
    color: '#6b7280',
    marginBottom: 4,
    marginTop: 2,
  },
  transactionMeta: {
    fontSize: 14,
    color: '#6b7280',
  },
  transactionAmount: {
    fontSize: Platform.OS === 'web' ? 20 : 18,
    fontWeight: 'bold',
    flexShrink: 0,
  },
  incomeText: {
    color: '#10b981',
  },
  expenseText: {
    color: '#ef4444',
  },
  actionsRow: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#f0fdf4',
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  sourceIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  sourceName: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '500',
  },
  helperContainer: {
    backgroundColor: '#dbeafe',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  helperText: {
    color: '#1d4ed8',
    fontSize: 14,
  },
  favoritesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  favoritesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  favoriteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: '#ffffff',
    marginRight: 8,
    marginBottom: 8,
  },
  favoriteIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  favoriteName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  modalContent: {
    maxHeight: 360,
  },
  modalContentContainer: {
    paddingBottom: 8,
  },
  pickerGroup: {
    marginBottom: 16,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
    minHeight: 56,
  },
  picker: {
    width: '100%',
    height: Platform.OS === 'android' ? 56 : 48,
  },
  iosPickerField: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  iosPickerValue: {
    fontSize: 16,
    color: '#111827',
  },
  iosPickerPlaceholder: {
    color: '#9ca3af',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  tagsContainer: {
    marginTop: 8,
  },
  tagsSectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 12,
    marginBottom: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: '#ffffff',
    marginRight: 8,
    marginBottom: 8,
  },
  tagIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  tagName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  tagNameSelected: {
    color: '#ffffff',
    fontWeight: '600',
  },
  transactionTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 4,
  },
  transactionTagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#f9fafb',
    marginRight: 6,
    marginBottom: 4,
  },
  transactionTagIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  transactionTagName: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  sourceFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#10b981',
    backgroundColor: '#ffffff',
    marginRight: 8,
    marginBottom: 8,
  },
  sourceFilterIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  sourceFilterName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
});

