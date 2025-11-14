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
import { transactionApi, categoryApi, sourceApi } from '../services/api';
import type { Transaction, Category, Source, TransactionItem } from '../types';

export const TransactionsScreen: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [isItemModalVisible, setItemModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedItemTransaction, setSelectedItemTransaction] = useState<Transaction | null>(null);
  const [selectedItem, setSelectedItem] = useState<TransactionItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [itemSubmitting, setItemSubmitting] = useState(false);
  const isIOS = Platform.OS === 'ios';

  type TransactionFormState = {
    description: string;
    amount: string;
    date: string;
    type: 'EXPENSE' | 'INCOME';
    categoryId: string;
    sourceId: string;
  };

  type TransactionItemFormState = {
    description: string;
    amount: string;
    categoryId: string;
  };

  const [formData, setFormData] = useState<TransactionFormState>({
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    type: 'EXPENSE',
    categoryId: '',
    sourceId: '',
  });

  const [itemFormData, setItemFormData] = useState<TransactionItemFormState>({
    description: '',
    amount: '',
    categoryId: '',
  });

  const defaultCategoryId = useMemo(
    () => (categories.length > 0 ? String(categories[0].id) : ''),
    [categories]
  );

  const defaultSourceId = useMemo(
    () => (sources.length > 0 ? String(sources[0].id) : ''),
    [sources]
  );

  const canManageTransactions = categories.length > 0 && sources.length > 0;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const [transactionsData, categoriesData, sourcesData] = await Promise.all([
        transactionApi.getAll(user.id),
        categoryApi.getAll(),
        sourceApi.getAll(user.id),
      ]);
      
      setTransactions(transactionsData);
      setCategories(categoriesData);
      setSources(sourcesData);
    } catch (error) {
      console.error('Error loading transactions:', error);
      Alert.alert('Error', 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = (overrides?: Partial<TransactionFormState>) => {
    setFormData({
      description: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      type: 'EXPENSE',
      categoryId: overrides?.categoryId ?? defaultCategoryId,
      sourceId: overrides?.sourceId ?? defaultSourceId,
      ...overrides,
    });
  };

  const openCreateModal = () => {
    if (!canManageTransactions) {
      Alert.alert(
        'Unavailable',
        'Please ensure you have at least one category and one source before creating a transaction.'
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
        'Please ensure you have at least one category and one source before updating a transaction.'
      );
      return;
    }
    setSelectedTransaction(transaction);
    resetForm({
      description: transaction.description,
      amount: transaction.amount.toString(),
      date: transaction.date ? transaction.date.substring(0, 10) : new Date().toISOString().split('T')[0],
      type: transaction.type,
      categoryId: String(transaction.categoryId),
      sourceId: String(transaction.sourceId),
    });
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedTransaction(null);
  };

  const openItemEditModal = (transaction: Transaction, item: TransactionItem) => {
    if (!canManageTransactions) {
      Alert.alert(
        'Unavailable',
        'Please ensure you have at least one category and one source before updating a transaction item.'
      );
      return;
    }
    setSelectedItemTransaction(transaction);
    setSelectedItem(item);
    setItemFormData({
      description: item.description,
      amount: item.amount.toString(),
      categoryId: String(item.categoryId),
    });
    setItemModalVisible(true);
  };

  const closeItemModal = () => {
    setItemModalVisible(false);
    setSelectedItemTransaction(null);
    setSelectedItem(null);
    setItemFormData({
      description: '',
      amount: '',
      categoryId: '',
    });
    setItemSubmitting(false);
  };

  const validateForm = () => {
    if (!formData.description.trim()) {
      Alert.alert('Validation Error', 'Description is required.');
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
    if (!formData.categoryId) {
      Alert.alert('Validation Error', 'Please select a category.');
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
        description: formData.description.trim(),
        amount: Number(formData.amount),
        date: formData.date,
        type: formData.type,
        categoryId: Number(formData.categoryId),
        sourceId: Number(formData.sourceId),
        items: [],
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
        description: formData.description.trim(),
        amount: Number(formData.amount),
        date: formData.date,
        type: formData.type,
        categoryId: Number(formData.categoryId),
        sourceId: Number(formData.sourceId),
        items: selectedTransaction.items ?? [],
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

  const getCategoryLabel = (id: string) => {
    const category = categories.find(c => c.id === Number(id));
    return category ? category.name : 'Select category';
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

  const openCategorySelectorIOS = (onSelect: (value: string) => void) => {
    if (categories.length === 0) {
      Alert.alert('No Categories', 'Please create a category first.');
      return;
    }
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: 'Category',
        options: [...categories.map(c => c.name), 'Cancel'],
        cancelButtonIndex: categories.length,
      },
      (selectedIndex) => {
        if (selectedIndex >= 0 && selectedIndex < categories.length) {
          onSelect(String(categories[selectedIndex].id));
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

  const openItemCategorySelectorIOS = () => {
    openCategorySelectorIOS((value) => {
      setItemFormData(prev => ({ ...prev, categoryId: value }));
    });
  };


  const validateItemForm = () => {
    if (!itemFormData.description.trim()) {
      Alert.alert('Validation Error', 'Item description is required.');
      return false;
    }
    if (!itemFormData.amount.trim() || Number.isNaN(Number(itemFormData.amount))) {
      Alert.alert('Validation Error', 'Item amount must be a valid number.');
      return false;
    }
    if (!itemFormData.categoryId) {
      Alert.alert('Validation Error', 'Please select an item category.');
      return false;
    }
    return true;
  };

  const handleItemUpdate = async () => {
    if (!selectedItemTransaction || !selectedItem) return;
    if (!validateItemForm()) return;

    try {
      setItemSubmitting(true);
      const updatedItems = (selectedItemTransaction.items ?? []).map(item =>
        item.id === selectedItem.id
          ? {
              ...item,
              description: itemFormData.description.trim(),
              amount: Number(itemFormData.amount),
              categoryId: Number(itemFormData.categoryId),
            }
          : item
      );

      const updatedTransaction = await transactionApi.update(selectedItemTransaction.id, {
        items: updatedItems,
      });

      setTransactions(prev =>
        prev.map(transaction =>
          transaction.id === updatedTransaction.id ? updatedTransaction : transaction
        )
      );
      setSelectedItemTransaction(updatedTransaction);
      if (selectedTransaction?.id === updatedTransaction.id) {
        setSelectedTransaction(updatedTransaction);
      }
      closeItemModal();
    } catch (error) {
      console.error('Error updating transaction item:', error);
      Alert.alert('Error', 'Failed to update transaction item');
    } finally {
      setItemSubmitting(false);
    }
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
              label="Description"
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              placeholder="Enter transaction description"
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
              <Text style={styles.pickerLabel}>Category</Text>
              {isIOS ? (
                <TouchableOpacity
                  style={styles.iosPickerField}
                  onPress={() =>
                    openCategorySelectorIOS((value) =>
                      setFormData(prev => ({ ...prev, categoryId: value }))
                    )
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.iosPickerValue,
                      !formData.categoryId && styles.iosPickerPlaceholder,
                    ]}
                  >
                    {formData.categoryId
                      ? getCategoryLabel(formData.categoryId)
                      : categories.length === 0
                        ? 'No categories available'
                        : 'Select category'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={formData.categoryId || defaultCategoryId}
                    onValueChange={(value) =>
                      setFormData(prev => ({ ...prev, categoryId: String(value) }))
                    }
                    style={styles.picker}
                  >
                    {categories.length === 0 ? (
                      <Picker.Item label="No categories available" value="" enabled={false} />
                    ) : (
                      categories.map(category => (
                        <Picker.Item key={category.id} label={category.name} value={String(category.id)} />
                      ))
                    )}
                  </Picker>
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

  const renderItemFormModal = () => (
    <Modal
      visible={isItemModalVisible}
      transparent
      animationType="slide"
      onRequestClose={closeItemModal}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Update Item</Text>
          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentContainer}>
            <Input
              label="Description"
              value={itemFormData.description}
              onChangeText={(text) => setItemFormData(prev => ({ ...prev, description: text }))}
              placeholder="Enter item description"
            />
            <Input
              label="Amount"
              value={itemFormData.amount}
              onChangeText={(text) => setItemFormData(prev => ({ ...prev, amount: text }))}
              placeholder="Enter amount"
              keyboardType="numeric"
            />
            <View style={styles.pickerGroup}>
              <Text style={styles.pickerLabel}>Category</Text>
              {isIOS ? (
                <TouchableOpacity
                  style={styles.iosPickerField}
                  onPress={openItemCategorySelectorIOS}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.iosPickerValue,
                      !itemFormData.categoryId && styles.iosPickerPlaceholder,
                    ]}
                  >
                    {itemFormData.categoryId
                      ? getCategoryLabel(itemFormData.categoryId)
                      : categories.length === 0
                        ? 'No categories available'
                        : 'Select category'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={itemFormData.categoryId}
                    onValueChange={(value) =>
                      setItemFormData(prev => ({ ...prev, categoryId: String(value) }))
                    }
                    style={styles.picker}
                  >
                    {categories.length === 0 ? (
                      <Picker.Item label="No categories available" value="" enabled={false} />
                    ) : (
                      categories.map(category => (
                        <Picker.Item key={category.id} label={category.name} value={String(category.id)} />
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
                onPress={closeItemModal}
                variant="secondary"
                disabled={itemSubmitting}
              />
            </View>
            <View style={styles.modalButton}>
              <Button
                title="Save"
                onPress={handleItemUpdate}
                loading={itemSubmitting}
                disabled={itemSubmitting}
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
              Add at least one category and one source before creating transactions.
            </Text>
          </View>
        )}
        {transactions.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubtext}>Add your first transaction to get started</Text>
          </Card>
        ) : (
          transactions.map((transaction) => {
            const category = categories.find(c => c.id === transaction.categoryId);
            const source = sources.find(s => s.id === transaction.sourceId);
            return (
              <Card key={transaction.id}>
                <TouchableOpacity
                  style={styles.transactionHeader}
                  onPress={() => openEditModal(transaction)}
                  activeOpacity={0.7}
                >
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionDescription}>
                      {transaction.description}
                    </Text>
                    <Text style={styles.transactionMeta}>
                      {category?.name || 'Unknown'} • {new Date(transaction.date).toLocaleDateString()}
                    </Text>
                    <View style={styles.sourceBadge}>
                      <Text style={styles.sourceIcon}>{source?.icon || '💳'}</Text>
                      <Text style={styles.sourceName}>{source?.name || 'Unknown Source'}</Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      transaction.type === 'INCOME' ? styles.incomeText : styles.expenseText,
                    ]}
                  >
                    {transaction.type === 'INCOME' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </Text>
                </TouchableOpacity>
                {transaction.items && transaction.items.length > 0 && (
                  <View style={styles.itemsContainer}>
                    <Text style={styles.itemsTitle}>Items:</Text>
                    {transaction.items.map((item) => {
                      const itemCategory = categories.find(c => c.id === item.categoryId);
                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.itemRow}
                          onPress={() => openItemEditModal(transaction, item)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.itemInfo}>
                            <Text style={styles.itemDescription}>{item.description}</Text>
                            {itemCategory && (
                              <Text style={styles.itemCategory}>{itemCategory.name}</Text>
                            )}
                          </View>
                          <Text style={styles.itemAmount}>
                            ${item.amount.toFixed(2)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
                <Button
                  title="Delete"
                  onPress={() => handleDelete(transaction.id)}
                  variant="danger"
                />
              </Card>
            );
          })
        )}
      </ScrollView>
      {renderFormModal('Add Transaction', isCreateModalVisible, closeCreateModal, handleCreate)}
      {renderFormModal('Update Transaction', isEditModalVisible, closeEditModal, handleUpdate)}
      {renderItemFormModal()}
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
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  transactionMeta: {
    fontSize: 14,
    color: '#6b7280',
  },
  transactionAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 16,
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
  itemsContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 6,
    marginBottom: 6,
  },
  itemInfo: {
    flex: 1,
  },
  itemDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 2,
  },
  itemCategory: {
    fontSize: 12,
    color: '#6b7280',
  },
  itemAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 12,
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
  },
  picker: {
    width: '100%',
    height: 48,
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
});
