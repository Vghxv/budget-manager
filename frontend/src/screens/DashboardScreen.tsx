import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Card } from '../components';
import { useAuth } from '../context/AuthContext';
import { transactionApi, sourceApi, tagApi } from '../services/api';
import type { Transaction, Source, Tag } from '../types';

export const DashboardScreen: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const [transactionsData, sourcesData, tagsData] = await Promise.all([
        transactionApi.getAll(user.id),
        sourceApi.getAll(user.id),
        tagApi.getAll(user.id),
      ]);
      
      setTransactions(transactionsData);
      setSources(sourcesData);
      setTags(tagsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalExpenses = () => {
    return transactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const calculateTotalIncome = () => {
    return transactions
      .filter(t => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const calculateSpendingBySource = () => {
    const spending: Record<number, number> = {};
    transactions
      .filter(t => t.type === 'EXPENSE')
      .forEach(t => {
        spending[t.sourceId] = (spending[t.sourceId] || 0) + t.amount;
      });
    return spending;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Welcome back, {user?.username}!</Text>
      </View>

      <View style={styles.content}>
        <Card>
          <Text style={styles.cardTitle}>Balance Overview</Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceLabel}>Income</Text>
              <Text style={[styles.balanceAmount, styles.incomeText]}>
                ${calculateTotalIncome().toFixed(2)}
              </Text>
            </View>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceLabel}>Expenses</Text>
              <Text style={[styles.balanceAmount, styles.expenseText]}>
                ${calculateTotalExpenses().toFixed(2)}
              </Text>
            </View>
          </View>
          <View style={styles.netBalanceContainer}>
            <Text style={styles.balanceLabel}>Net Balance</Text>
            <Text style={styles.netBalanceAmount}>
              ${(calculateTotalIncome() - calculateTotalExpenses()).toFixed(2)}
            </Text>
          </View>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Money Sources</Text>
          <Text style={styles.sourceText}>
            Total Sources: {sources.length}
          </Text>
          {sources.length > 0 && (
            <>
              <Text style={styles.sourceText}>
                Spending by Source:
              </Text>
              {sources.map((source) => {
                const spending = calculateSpendingBySource()[source.id] || 0;
                return (
                  <View key={source.id} style={styles.sourceItem}>
                    <Text style={styles.sourceItemIcon}>{source.icon}</Text>
                    <View style={styles.sourceItemContent}>
                      <Text style={styles.sourceItemName}>{source.name}</Text>
                      <Text style={styles.sourceItemAmount}>
                        ${spending.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </>
          )}
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Recent Transactions</Text>
          {transactions.slice(0, 5).map((transaction, index) => {
            const transactionTags = tags.filter(t => transaction.tagIds.includes(t.id));
            return (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionContent}>
                  <Text style={styles.transactionTitle}>
                    {transaction.title}
                  </Text>
                  {transaction.description && (
                    <Text style={styles.transactionDescription} numberOfLines={1}>
                      {transaction.description}
                    </Text>
                  )}
                  {transactionTags.length > 0 && (
                    <View style={styles.transactionTagsContainer}>
                      {transactionTags.map(tag => (
                        <View
                          key={tag.id}
                          style={[styles.transactionTagChip, { borderColor: tag.color }]}
                        >
                          <Text style={styles.transactionTagIcon}>{tag.icon}</Text>
                          <Text style={styles.transactionTagName}>{tag.name}</Text>
                        </View>
                      ))}
                    </View>
                  )}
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
            );
          })}
          {transactions.length === 0 && (
            <Text style={styles.emptyText}>No transactions yet</Text>
          )}
        </Card>
      </View>
    </ScrollView>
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
    fontSize: 16,
    color: '#e0e7ff',
  },
  content: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#1f2937',
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  incomeText: {
    color: '#10b981',
  },
  expenseText: {
    color: '#ef4444',
  },
  netBalanceContainer: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  netBalanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  infoText: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 8,
  },
  sourceText: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 8,
  },
  sourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginVertical: 4,
    backgroundColor: '#f9fafb',
    borderRadius: 6,
  },
  sourceItemIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  sourceItemContent: {
    flex: 1,
  },
  sourceItemName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  sourceItemAmount: {
    fontSize: 14,
    color: '#ef4444',
    fontWeight: '600',
    marginTop: 2,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  transactionContent: {
    flex: 1,
    marginRight: 8,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 2,
  },
  transactionDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  transactionTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
  },
  transactionTagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: '#f9fafb',
    marginRight: 6,
    marginBottom: 4,
  },
  transactionTagIcon: {
    fontSize: 10,
    marginRight: 3,
  },
  transactionTagName: {
    fontSize: 11,
    color: '#374151',
    fontWeight: '500',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14,
  },
});
