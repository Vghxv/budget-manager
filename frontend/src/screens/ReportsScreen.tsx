import React, { useState, useEffect, useMemo } from 'react';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';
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

  // Aggregate spending by tag from monthlySpending data
  const spendingByTag = useMemo(() => {
    const tagMap = new Map<string, number>();
    
    monthlySpending.forEach((report) => {
      report.tagNames.forEach((tagName) => {
        const current = tagMap.get(tagName) || 0;
        tagMap.set(tagName, current + report.totalAmount);
      });
    });
    
    return Array.from(tagMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [monthlySpending]);

  // Prepare spending by source data for pie chart
  const sourceChartData = useMemo(() => {
    return spendingBySource.map((source) => ({
      name: source.sourceName,
      value: source.totalAmount,
    }));
  }, [spendingBySource]);

  // Professional color palette for pie charts
  const COLORS = [
    '#475569', // slate-600
    '#64748B', // slate-500
    '#0F172A', // slate-900
    '#1E293B', // slate-800
    '#334155', // slate-700
    '#94A3B8', // slate-400
    '#CBD5E1', // slate-300
    '#E2E8F0', // slate-200
    '#F1F5F9', // slate-100
    '#1E40AF', // blue-800
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-xl shadow-xl">
          <p className="font-semibold text-slate-800 mb-1">{payload[0].name}</p>
          <p className="text-slate-900 font-bold text-lg">${payload[0].value.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin h-12 w-12 text-slate-600 mb-4"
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
          <p className="text-slate-600 font-medium">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 overflow-auto">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 shadow-md">
        <h1 className="text-4xl font-bold text-white mb-2">Financial Reports</h1>
        <p className="text-base text-slate-300">Comprehensive spending analysis and insights</p>
      </div>

      <div className="p-5">
        <Card>
          <h2 className="text-xl font-bold mb-5 text-slate-800">Select Month</h2>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl text-base bg-white focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all duration-200 font-medium text-slate-700"
          >
            {generateMonthOptions().map(month => (
              <option key={month} value={month}>
                {formatMonth(month)}
              </option>
            ))}
          </select>
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">
            Monthly Spending by Tag ({formatMonth(selectedMonth)})
          </h2>
          {monthlySpending.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 text-base font-medium">No spending data for this month</p>
            </div>
          ) : (
            <>
              {spendingByTag.length > 0 && (
                <div className="mb-8 bg-slate-50 rounded-xl p-4">
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={spendingByTag}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                        outerRadius={110}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {spendingByTag.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend 
                        wrapperStyle={{ fontSize: '14px', fontWeight: '500' }}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="mt-6 space-y-3">
                {monthlySpending.map((report, index) => (
                  <div key={index} className="flex justify-between items-start py-4 px-4 bg-slate-50 rounded-xl border border-gray-100 hover:bg-slate-100 transition-colors duration-200">
                    <div className="flex-1 mr-4 min-w-0">
                      <p className="text-base font-semibold text-slate-800 mb-1.5 line-clamp-2">
                        {report.tagNames.join(', ')}
                      </p>
                      <p className="text-sm text-slate-600 mb-1 line-clamp-1 font-medium">{report.sourceName}</p>
                      <p className="text-xs text-slate-500 font-medium">
                        {report.transactionCount} transaction{report.transactionCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <p className="text-xl font-bold text-slate-900 flex-shrink-0">
                      ${report.totalAmount.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">
            Spending by Source ({formatMonth(selectedMonth)})
          </h2>
          {spendingBySource.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 text-base font-medium">No spending data for this month</p>
            </div>
          ) : (
            <>
              {sourceChartData.length > 0 && (
                <div className="mb-8 bg-slate-50 rounded-xl p-4">
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={sourceChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                        outerRadius={110}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {sourceChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend 
                        wrapperStyle={{ fontSize: '14px', fontWeight: '500' }}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="mt-6 space-y-3">
                {spendingBySource.map((source) => (
                  <div key={source.sourceId} className="flex justify-between items-start py-4 px-4 bg-slate-50 rounded-xl border border-gray-100 hover:bg-slate-100 transition-colors duration-200">
                    <div className="flex-1 mr-4 min-w-0">
                      <p className="text-base font-semibold text-slate-800 mb-1">{source.sourceName}</p>
                      <p className="text-xs text-slate-500 font-medium">
                        {source.transactionCount} transaction{source.transactionCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <p className="text-xl font-bold text-slate-900 flex-shrink-0">
                      ${source.totalAmount.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">Spending Trends (Last 6 Months)</h2>
          {spendingTrends.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 text-base font-medium">No trend data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {spendingTrends.map((trend) => (
                <div key={trend.month} className="bg-slate-50 rounded-xl p-5 border border-gray-100 hover:bg-slate-100 transition-colors duration-200">
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-gray-200">
                    <p className="text-lg font-bold text-slate-800 flex-1 mr-2">{formatMonth(trend.month)}</p>
                    <p className="text-2xl font-bold text-slate-900 flex-shrink-0">
                      ${trend.totalAmount.toFixed(2)}
                    </p>
                  </div>
                  {trend.sourceBreakdown.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {trend.sourceBreakdown.map((source) => (
                        <div key={source.sourceId} className="flex justify-between items-center py-2 px-3 bg-white rounded-lg">
                          <p className="text-sm text-slate-700 flex-1 mr-2 font-medium">{source.sourceName}</p>
                          <p className="text-sm font-semibold text-slate-800 flex-shrink-0">
                            ${source.amount.toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
