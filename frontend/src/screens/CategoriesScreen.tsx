import React, { useState, useEffect } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input, ColorPicker } from '../components';
import { useAuth } from '../context/AuthContext';
import { categoryApi, favoriteApi } from '../services/api';
import type { Category } from '../types';

export const CategoriesScreen: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [favoriteCategories, setFavoriteCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isIOS = Platform.OS === 'ios';

  type CategoryFormState = {
    name: string;
    type: 'EXPENSE' | 'INCOME';
    color: string;
    icon: string;
  };

  const [formData, setFormData] = useState<CategoryFormState>({
    name: '',
    type: 'EXPENSE',
    color: '#3b82f6',
    icon: '📁',
  });

  useEffect(() => {
    loadCategories();
    loadFavorites();
  }, [user]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryApi.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
      Alert.alert('Error', 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    if (!user) return;
    try {
      const favorites = await favoriteApi.getAll(user.id);
      setFavoriteCategories(favorites);
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const isFavorite = (categoryId: number) => {
    return favoriteCategories.some(c => c.id === categoryId);
  };

  const toggleFavorite = async (category: Category) => {
    if (!user) return;
    
    try {
      if (isFavorite(category.id)) {
        await favoriteApi.remove(user.id, category.id);
      } else {
        await favoriteApi.add(user.id, category.id);
      }
      await loadFavorites();
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Failed to update favorite');
    }
  };

  const resetForm = (overrides?: Partial<CategoryFormState>) => {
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

  const openEditModal = (category: Category) => {
    setSelectedCategory(category);
    resetForm({
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
    });
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedCategory(null);
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Name is required.');
      return false;
    }
    if (!formData.color.trim()) {
      Alert.alert('Validation Error', 'Color is required.');
      return false;
    }
    if (!formData.icon.trim()) {
      Alert.alert('Validation Error', 'Icon is required.');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const newCategory = await categoryApi.create({
        name: formData.name.trim(),
        type: formData.type,
        color: formData.color.trim(),
        icon: formData.icon.trim(),
      });
      setCategories(prev => [newCategory, ...prev]);
      closeCreateModal();
    } catch (error) {
      console.error('Error creating category:', error);
      Alert.alert('Error', 'Failed to create category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedCategory) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const updatedCategory = await categoryApi.update(selectedCategory.id, {
        name: formData.name.trim(),
        type: formData.type,
        color: formData.color.trim(),
        icon: formData.icon.trim(),
      });
      setCategories(prev =>
        prev.map(category =>
          category.id === updatedCategory.id ? updatedCategory : category
        )
      );
      closeEditModal();
    } catch (error) {
      console.error('Error updating category:', error);
      Alert.alert('Error', 'Failed to update category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert(
      'Delete Category',
      'Are you sure you want to delete this category?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await categoryApi.delete(id);
              setCategories(categories.filter(c => c.id !== id));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete category');
            }
          },
        },
      ]
    );
  };

  const getTypeLabel = (type: 'EXPENSE' | 'INCOME') =>
    type === 'EXPENSE' ? 'Expense' : 'Income';

  const openTypeSelectorIOS = () => {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: 'Category Type',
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
              label="Name"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="Enter category name"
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  const expenseCategories = categories.filter(c => c.type === 'EXPENSE');
  const incomeCategories = categories.filter(c => c.type === 'INCOME');
  const isWeb = Platform.OS === 'web';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Categories</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.actionsRow}>
          <Button
            title="Add Category"
            onPress={openCreateModal}
          />
        </View>

        <Text style={styles.sectionTitle}>Expense Categories</Text>
        {expenseCategories.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No expense categories yet</Text>
          </Card>
        ) : (
          expenseCategories.map((category) => (
            <Card key={category.id}>
              <View style={isWeb ? styles.categoryRow : styles.categoryColumn}>
                <TouchableOpacity
                  style={[styles.categoryHeader, isWeb && styles.categoryHeaderWeb]}
                  onPress={() => openEditModal(category)}
                  activeOpacity={0.7}
                >
                  <View style={styles.categoryInfo}>
                    <View style={styles.categoryRow}>
                      <View style={[styles.colorIndicator, { backgroundColor: category.color }]} />
                      <View style={styles.categoryDetails}>
                        <View style={styles.categoryNameRow}>
                          <Text style={styles.categoryName}>{category.name}</Text>
                          {user && (
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation();
                                toggleFavorite(category);
                              }}
                              style={styles.favoriteButton}
                            >
                              <Ionicons
                                name={isFavorite(category.id) ? 'star' : 'star-outline'}
                                size={20}
                                color={isFavorite(category.id) ? '#fbbf24' : '#9ca3af'}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={styles.categoryIcon}>{category.icon}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
                <View style={isWeb ? styles.deleteButtonWeb : styles.deleteButtonMobile}>
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(category.id)}
                    variant="danger"
                  />
                </View>
              </View>
            </Card>
          ))
        )}

        <Text style={styles.sectionTitle}>Income Categories</Text>
        {incomeCategories.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No income categories yet</Text>
          </Card>
        ) : (
          incomeCategories.map((category) => (
            <Card key={category.id}>
              <View style={isWeb ? styles.categoryRow : styles.categoryColumn}>
                <TouchableOpacity
                  style={[styles.categoryHeader, isWeb && styles.categoryHeaderWeb]}
                  onPress={() => openEditModal(category)}
                  activeOpacity={0.7}
                >
                  <View style={styles.categoryInfo}>
                    <View style={styles.categoryRow}>
                      <View style={[styles.colorIndicator, { backgroundColor: category.color }]} />
                      <View style={styles.categoryDetails}>
                        <View style={styles.categoryNameRow}>
                          <Text style={styles.categoryName}>{category.name}</Text>
                          {user && (
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation();
                                toggleFavorite(category);
                              }}
                              style={styles.favoriteButton}
                            >
                              <Ionicons
                                name={isFavorite(category.id) ? 'star' : 'star-outline'}
                                size={20}
                                color={isFavorite(category.id) ? '#fbbf24' : '#9ca3af'}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={styles.categoryIcon}>{category.icon}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
                <View style={isWeb ? styles.deleteButtonWeb : styles.deleteButtonMobile}>
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(category.id)}
                    variant="danger"
                  />
                </View>
              </View>
            </Card>
          ))
        )}

        {categories.length === 0 && (
          <Card>
            <Text style={styles.emptyText}>No categories available</Text>
            <Text style={styles.emptySubtext}>Add your first category to get started</Text>
          </Card>
        )}
      </ScrollView>
      {renderFormModal('Add Category', isCreateModalVisible, closeCreateModal, handleCreate)}
      {renderFormModal('Update Category', isEditModalVisible, closeEditModal, handleUpdate)}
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
  actionsRow: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 12,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryColumn: {
    flexDirection: 'column',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryHeaderWeb: {
    flex: 1,
    marginBottom: 0,
    marginRight: 16,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  colorIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  favoriteButton: {
    padding: 4,
    marginLeft: 8,
  },
  categoryIcon: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 2,
  },
  deleteButtonWeb: {
    alignSelf: 'center',
  },
  deleteButtonMobile: {
    // No additional styling needed - spacing comes from categoryHeader marginBottom
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#9ca3af',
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
