import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Button, Card } from '../components';
import { useAuth } from '../context/AuthContext';
import { transactionApi, categoryApi, sourceApi } from '../services/api';
import type { Transaction, Category, Source } from '../types';

export const TransactionsScreen: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);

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
                <View style={styles.transactionHeader}>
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
                </View>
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
});
