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
  const isIOS = Platform.OS === 'ios';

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
      Alert.alert('Error', 'Failed to load tags');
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
      Alert.alert('Error', 'Failed to update favorite');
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
      Alert.alert('Success', `Tag "${template.name}" created from template`);
    } catch (error) {
      console.error('Error creating tag from template:', error);
      Alert.alert('Error', 'Failed to create tag from template');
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
      Alert.alert('Success', 'Default tags created successfully');
    } catch (error) {
      console.error('Error creating default tags:', error);
      Alert.alert('Error', 'Failed to create default tags');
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
      Alert.alert('Error', 'Failed to create tag');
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
      Alert.alert('Error', 'Failed to update tag');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!user) return;
    Alert.alert(
      'Delete Tag',
      'Are you sure you want to delete this tag?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await tagApi.delete(user.id, id);
              setTags(tags.filter(t => t.id !== id));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete tag');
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
        title: 'Tag Type',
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

  const expenseTags = tags.filter(t => t.type === 'EXPENSE');
  const incomeTags = tags.filter(t => t.type === 'INCOME');
  const isWeb = Platform.OS === 'web';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tags</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.actionsRow}>
          <Button
            title="Add Tag"
            onPress={openCreateModal}
          />
          {tags.length === 0 && (
            <View style={styles.defaultTagsButton}>
              <Button
                title="Create Default Tags"
                onPress={handleCreateDefaultTags}
                variant="secondary"
                loading={submitting}
                disabled={submitting}
              />
            </View>
          )}
        </View>

        {tags.length === 0 && tagTemplates.length > 0 && (
          <Card>
            <Text style={styles.sectionTitle}>Tag Templates</Text>
            <Text style={styles.helperText}>
              Create tags from templates to get started, or use "Create Default Tags" above
            </Text>
            <View style={styles.templatesContainer}>
              {tagTemplates.slice(0, 8).map((template) => (
                <TouchableOpacity
                  key={template.id}
                  style={[styles.templateChip, { borderColor: template.color }]}
                  onPress={() => createFromTemplate(template)}
                  disabled={submitting}
                >
                  <Text style={styles.templateIcon}>{template.icon}</Text>
                  <Text style={styles.templateName}>{template.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>
        )}

        <Text style={styles.sectionTitle}>Expense Tags</Text>
        {expenseTags.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No expense tags yet</Text>
          </Card>
        ) : (
          expenseTags.map((tag) => (
            <Card key={tag.id}>
              <View style={isWeb ? styles.categoryRow : styles.categoryColumn}>
                <TouchableOpacity
                  style={[styles.categoryHeader, isWeb && styles.categoryHeaderWeb]}
                  onPress={() => openEditModal(tag)}
                  activeOpacity={0.7}
                >
                  <View style={styles.categoryInfo}>
                    <View style={styles.categoryRow}>
                      <View style={[styles.colorIndicator, { backgroundColor: tag.color }]} />
                      <View style={styles.categoryDetails}>
                        <View style={styles.categoryNameRow}>
                          <Text style={styles.categoryName}>{tag.name}</Text>
                          {user && (
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation();
                                toggleFavorite(tag);
                              }}
                              style={styles.favoriteButton}
                            >
                              <Ionicons
                                name={isFavorite(tag.id) ? 'star' : 'star-outline'}
                                size={20}
                                color={isFavorite(tag.id) ? '#fbbf24' : '#9ca3af'}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={styles.categoryIcon}>{tag.icon}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
                <View style={isWeb ? styles.deleteButtonWeb : styles.deleteButtonMobile}>
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(tag.id)}
                    variant="danger"
                  />
                </View>
              </View>
            </Card>
          ))
        )}

        <Text style={styles.sectionTitle}>Income Tags</Text>
        {incomeTags.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No income tags yet</Text>
          </Card>
        ) : (
          incomeTags.map((tag) => (
            <Card key={tag.id}>
              <View style={isWeb ? styles.categoryRow : styles.categoryColumn}>
                <TouchableOpacity
                  style={[styles.categoryHeader, isWeb && styles.categoryHeaderWeb]}
                  onPress={() => openEditModal(tag)}
                  activeOpacity={0.7}
                >
                  <View style={styles.categoryInfo}>
                    <View style={styles.categoryRow}>
                      <View style={[styles.colorIndicator, { backgroundColor: tag.color }]} />
                      <View style={styles.categoryDetails}>
                        <View style={styles.categoryNameRow}>
                          <Text style={styles.categoryName}>{tag.name}</Text>
                          {user && (
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation();
                                toggleFavorite(tag);
                              }}
                              style={styles.favoriteButton}
                            >
                              <Ionicons
                                name={isFavorite(tag.id) ? 'star' : 'star-outline'}
                                size={20}
                                color={isFavorite(tag.id) ? '#fbbf24' : '#9ca3af'}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={styles.categoryIcon}>{tag.icon}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
                <View style={isWeb ? styles.deleteButtonWeb : styles.deleteButtonMobile}>
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(tag.id)}
                    variant="danger"
                  />
                </View>
              </View>
            </Card>
          ))
        )}

        {tags.length === 0 && (
          <Card>
            <Text style={styles.emptyText}>No tags available</Text>
            <Text style={styles.emptySubtext}>Add your first tag to get started</Text>
          </Card>
        )}
      </ScrollView>
      {renderFormModal('Add Tag', isCreateModalVisible, closeCreateModal, handleCreate)}
      {renderFormModal('Update Tag', isEditModalVisible, closeEditModal, handleUpdate)}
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
    flexDirection: 'row',
    gap: 8,
  },
  defaultTagsButton: {
    flex: 1,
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
  helperText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  templatesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  templateChip: {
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
  templateIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  templateName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
});

