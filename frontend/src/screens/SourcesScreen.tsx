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
} from 'react-native';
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
      Alert.alert('Error', 'Failed to load money sources');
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
    if (!user) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const newSource = await sourceApi.create({
        userId: user.id,
        name: formData.name.trim(),
        icon: formData.icon.trim(),
        color: formData.color.trim(),
        createdAt: new Date().toISOString(),
      });
      setSources(prev => [newSource, ...prev]);
      closeCreateModal();
    } catch (error) {
      console.error('Error creating source:', error);
      Alert.alert('Error', 'Failed to create source');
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
      Alert.alert('Error', 'Failed to update source');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert(
      'Delete Source',
      'Are you sure you want to delete this money source?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await sourceApi.delete(id);
              setSources(sources.filter(s => s.id !== id));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete source');
            }
          },
        },
      ]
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

  const isWeb = Platform.OS === 'web';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Money Sources</Text>
        <Text style={styles.subtitle}>Manage your payment methods</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.actionsRow}>
          <Button
            title="Add Source"
            onPress={openCreateModal}
          />
        </View>

        {sources.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No money sources yet</Text>
            <Text style={styles.emptySubtext}>Add a source to track your transactions</Text>
          </Card>
        ) : (
          sources.map((source) => (
            <Card key={source.id}>
              <View style={isWeb ? styles.sourceRow : styles.sourceColumn}>
                <TouchableOpacity
                  style={[styles.sourceHeader, isWeb && styles.sourceHeaderWeb]}
                  onPress={() => openEditModal(source)}
                  activeOpacity={0.7}
                >
                  <View style={styles.sourceInfo}>
                    <Text style={styles.sourceIcon}>{source.icon}</Text>
                    <View style={styles.sourceDetails}>
                      <Text style={styles.sourceName}>{source.name}</Text>
                      <Text style={styles.sourceDate}>
                        Added {new Date(source.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.colorIndicator, { backgroundColor: source.color }]} />
                </TouchableOpacity>
                <View style={isWeb ? styles.deleteButtonWeb : styles.deleteButtonMobile}>
                  <Button
                    title="Delete"
                    onPress={() => handleDelete(source.id)}
                    variant="danger"
                  />
                </View>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
      {renderFormModal('Add Source', isCreateModalVisible, closeCreateModal, handleCreate)}
      {renderFormModal('Update Source', isEditModalVisible, closeEditModal, handleUpdate)}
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
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#dbeafe',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  actionsRow: {
    marginBottom: 16,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sourceColumn: {
    flexDirection: 'column',
  },
  sourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    flex: 1,
  },
  sourceHeaderWeb: {
    marginBottom: 0,
    marginRight: 16,
  },
  sourceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sourceDetails: {
    flex: 1,
  },
  sourceIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  sourceName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  sourceDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  colorIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginLeft: 12,
  },
  deleteButtonWeb: {
    alignSelf: 'center',
  },
  deleteButtonMobile: {
    // No additional styling needed - spacing comes from sourceHeader marginBottom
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
