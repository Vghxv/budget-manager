import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  TouchableOpacity,
  ActionSheetIOS,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Card } from '../components';
import { useAuth } from '../context/AuthContext';
import { reportsApi, type MonthlySpendingReport, type SpendingBySource, type SpendingTrend } from '../services/api';

export const ReportsScreen: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const isIOS = Platform.OS === 'ios';
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  
  const [monthlySpending, setMonthlySpending] = useState<MonthlySpendingReport[]>([]);
  const [spendingBySource, setSpendingBySource] = useState<SpendingBySource[]>([]);
  const [spendingTrends, setSpendingTrends] = useState<SpendingTrend[]>([]);

  useEffect(() => {
    if (user) {
      loadReports();
    }
  }, [user, selectedMonth]);

  const loadReports = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const [monthlyData, sourceData, trendsData] = await Promise.all([
        reportsApi.getMonthlySpending(user.id, selectedMonth),
        reportsApi.getSpendingBySource(user.id, selectedMonth),
        reportsApi.getSpendingTrends(user.id, 6),
      ]);
      
      setMonthlySpending(monthlyData);
      setSpendingBySource(sourceData);
      setSpendingTrends(trendsData);
    } catch (error) {
      console.error('Error loading reports:', error);
      Alert.alert('Error', 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const generateMonthOptions = () => {
    const options: string[] = [];
    const now = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      options.push(monthStr);
    }
    
    return options;
  };

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  const openMonthSelectorIOS = () => {
    const monthOptions = generateMonthOptions();
    const monthLabels = monthOptions.map(month => formatMonth(month));
    
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: 'Select Month',
        options: [...monthLabels, 'Cancel'],
        cancelButtonIndex: monthLabels.length,
      },
      (selectedIndex) => {
        if (selectedIndex >= 0 && selectedIndex < monthOptions.length) {
          setSelectedMonth(monthOptions[selectedIndex]);
        }
      }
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
        <Text style={styles.subtitle}>Monthly spending analysis</Text>
      </View>

      <View style={styles.content}>
        <Card>
          <Text style={styles.cardTitle}>Select Month</Text>
          {isIOS ? (
            <TouchableOpacity
              style={styles.iosPickerField}
              onPress={openMonthSelectorIOS}
              activeOpacity={0.7}
            >
              <Text style={styles.iosPickerValue}>{formatMonth(selectedMonth)}</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedMonth}
                onValueChange={(value) => setSelectedMonth(value)}
                style={styles.picker}
              >
                {generateMonthOptions().map(month => (
                  <Picker.Item
                    key={month}
                    label={formatMonth(month)}
                    value={month}
                  />
                ))}
              </Picker>
            </View>
          )}
        </Card>

        <Card>
          <Text style={styles.cardTitle}>
            Monthly Spending by Tag ({formatMonth(selectedMonth)})
          </Text>
          {monthlySpending.length === 0 ? (
            <Text style={styles.emptyText}>No spending data for this month</Text>
          ) : (
            monthlySpending.map((report, index) => (
              <View key={index} style={styles.reportItem}>
                <View style={styles.reportItemContent}>
                  <Text style={styles.reportCategory} numberOfLines={2}>
                    {report.tagNames.join(', ')}
                  </Text>
                  <Text style={styles.reportSource} numberOfLines={1}>{report.sourceName}</Text>
                  <Text style={styles.reportCount}>
                    {report.transactionCount} transaction{report.transactionCount !== 1 ? 's' : ''}
                  </Text>
                </View>
                <Text style={styles.reportAmount}>
                  ${report.totalAmount.toFixed(2)}
                </Text>
              </View>
            ))
          )}
        </Card>

        <Card>
          <Text style={styles.cardTitle}>
            Spending by Source ({formatMonth(selectedMonth)})
          </Text>
          {spendingBySource.length === 0 ? (
            <Text style={styles.emptyText}>No spending data for this month</Text>
          ) : (
            spendingBySource.map((source) => (
              <View key={source.sourceId} style={styles.sourceReportItem}>
                <View style={styles.sourceReportContent}>
                  <Text style={styles.sourceReportName}>{source.sourceName}</Text>
                  <Text style={styles.sourceReportCount}>
                    {source.transactionCount} transaction{source.transactionCount !== 1 ? 's' : ''}
                  </Text>
                </View>
                <Text style={styles.sourceReportAmount}>
                  ${source.totalAmount.toFixed(2)}
                </Text>
              </View>
            ))
          )}
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Spending Trends (Last 6 Months)</Text>
          {spendingTrends.length === 0 ? (
            <Text style={styles.emptyText}>No trend data available</Text>
          ) : (
            spendingTrends.map((trend) => (
              <View key={trend.month} style={styles.trendItem}>
                <View style={styles.trendHeader}>
                  <Text style={styles.trendMonth}>{formatMonth(trend.month)}</Text>
                  <Text style={styles.trendTotal}>
                    ${trend.totalAmount.toFixed(2)}
                  </Text>
                </View>
                {trend.sourceBreakdown.length > 0 && (
                  <View style={styles.trendBreakdown}>
                    {trend.sourceBreakdown.map((source) => (
                      <View key={source.sourceId} style={styles.trendSourceItem}>
                        <Text style={styles.trendSourceName}>{source.sourceName}</Text>
                        <Text style={styles.trendSourceAmount}>
                          ${source.amount.toFixed(2)}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))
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
    fontSize: Platform.OS === 'web' ? 18 : 16,
    fontWeight: '600',
    marginBottom: 16,
    color: '#1f2937',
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
  reportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  reportItemContent: {
    flex: 1,
    marginRight: 8,
    minWidth: 0,
  },
  reportCategory: {
    fontSize: Platform.OS === 'web' ? 16 : 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  reportSource: {
    fontSize: Platform.OS === 'web' ? 14 : 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  reportCount: {
    fontSize: Platform.OS === 'web' ? 12 : 11,
    color: '#9ca3af',
  },
  reportAmount: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    fontWeight: 'bold',
    color: '#ef4444',
    flexShrink: 0,
  },
  sourceReportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  sourceReportContent: {
    flex: 1,
    marginRight: 8,
    minWidth: 0,
  },
  sourceReportName: {
    fontSize: Platform.OS === 'web' ? 16 : 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  sourceReportCount: {
    fontSize: Platform.OS === 'web' ? 12 : 11,
    color: '#9ca3af',
  },
  sourceReportAmount: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    fontWeight: 'bold',
    color: '#ef4444',
    flexShrink: 0,
  },
  trendItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  trendMonth: {
    fontSize: Platform.OS === 'web' ? 16 : 14,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
    marginRight: 8,
  },
  trendTotal: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    fontWeight: 'bold',
    color: '#ef4444',
    flexShrink: 0,
  },
  trendBreakdown: {
    marginTop: 8,
    paddingLeft: 16,
  },
  trendSourceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  trendSourceName: {
    fontSize: Platform.OS === 'web' ? 14 : 12,
    color: '#6b7280',
    flex: 1,
    marginRight: 8,
  },
  trendSourceAmount: {
    fontSize: Platform.OS === 'web' ? 14 : 12,
    fontWeight: '600',
    color: '#6b7280',
    flexShrink: 0,
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14,
    paddingVertical: 16,
  },
});

