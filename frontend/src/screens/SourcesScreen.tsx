import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Button, Card } from '../components';
import { useAuth } from '../context/AuthContext';
import { sourceApi } from '../services/api';
import type { Source } from '../types';

export const SourcesScreen: React.FC = () => {
  const { user } = useAuth();
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);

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
        <Text style={styles.title}>Money Sources</Text>
        <Text style={styles.subtitle}>Manage your payment methods</Text>
      </View>

      <ScrollView style={styles.content}>
        {sources.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No money sources yet</Text>
            <Text style={styles.emptySubtext}>Add a source to track your transactions</Text>
          </Card>
        ) : (
          sources.map((source) => (
            <Card key={source.id}>
              <View style={styles.sourceHeader}>
                <View style={styles.sourceInfo}>
                  <Text style={styles.sourceIcon}>{source.icon}</Text>
                  <View>
                    <Text style={styles.sourceName}>{source.name}</Text>
                    <Text style={styles.sourceDate}>
                      Added {new Date(source.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={[styles.colorIndicator, { backgroundColor: source.color }]} />
              </View>
              <Button
                title="Delete"
                onPress={() => handleDelete(source.id)}
                variant="danger"
              />
            </Card>
          ))
        )}
      </ScrollView>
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
  sourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sourceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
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
});
