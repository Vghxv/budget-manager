import React, { useState, useEffect } from 'react';
import { Card } from '../components';
import { useAuth } from '../context/AuthContext';
import { reportsApi, type MonthlySpendingReport, type SpendingBySource, type SpendingTrend } from '../services/api';

export const ReportsScreen: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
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
      window.alert('Error: Failed to load reports');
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
      options.push(monthStr);
    }
    
    return options;
  };

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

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
    <div className="flex-1 bg-gray-100 overflow-auto">
      <div className="bg-blue-600 p-6">
        <h1 className="text-3xl font-bold text-white mb-1">Reports</h1>
        <p className="text-base text-blue-100">Monthly spending analysis</p>
      </div>

      <div className="p-4">
        <Card>
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Select Month</h2>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full px-4 py-3.5 border border-gray-300 rounded-lg text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {generateMonthOptions().map(month => (
              <option key={month} value={month}>
                {formatMonth(month)}
              </option>
            ))}
          </select>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4 text-gray-800">
            Monthly Spending by Tag ({formatMonth(selectedMonth)})
          </h2>
          {monthlySpending.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-4">No spending data for this month</p>
          ) : (
            monthlySpending.map((report, index) => (
              <div key={index} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                <div className="flex-1 mr-2 min-w-0">
                  <p className="text-base font-semibold text-gray-800 mb-1 line-clamp-2">
                    {report.tagNames.join(', ')}
                  </p>
                  <p className="text-sm text-gray-600 mb-0.5 line-clamp-1">{report.sourceName}</p>
                  <p className="text-xs text-gray-400">
                    {report.transactionCount} transaction{report.transactionCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <p className="text-lg font-bold text-red-500 flex-shrink-0">
                  ${report.totalAmount.toFixed(2)}
                </p>
              </div>
            ))
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4 text-gray-800">
            Spending by Source ({formatMonth(selectedMonth)})
          </h2>
          {spendingBySource.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-4">No spending data for this month</p>
          ) : (
            spendingBySource.map((source) => (
              <div key={source.sourceId} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                <div className="flex-1 mr-2 min-w-0">
                  <p className="text-base font-semibold text-gray-800 mb-1">{source.sourceName}</p>
                  <p className="text-xs text-gray-400">
                    {source.transactionCount} transaction{source.transactionCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <p className="text-lg font-bold text-red-500 flex-shrink-0">
                  ${source.totalAmount.toFixed(2)}
                </p>
              </div>
            ))
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Spending Trends (Last 6 Months)</h2>
          {spendingTrends.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-4">No trend data available</p>
          ) : (
            spendingTrends.map((trend) => (
              <div key={trend.month} className="mb-4 pb-4 border-b border-gray-200 last:border-0">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-base font-semibold text-gray-800 flex-1 mr-2">{formatMonth(trend.month)}</p>
                  <p className="text-lg font-bold text-red-500 flex-shrink-0">
                    ${trend.totalAmount.toFixed(2)}
                  </p>
                </div>
                {trend.sourceBreakdown.length > 0 && (
                  <div className="mt-2 pl-4">
                    {trend.sourceBreakdown.map((source) => (
                      <div key={source.sourceId} className="flex justify-between items-center py-1.5">
                        <p className="text-sm text-gray-600 flex-1 mr-2">{source.sourceName}</p>
                        <p className="text-sm font-semibold text-gray-600 flex-shrink-0">
                          ${source.amount.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
};
