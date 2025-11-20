import React, { useState, useEffect } from 'react';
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
        <h1 className="text-3xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-base text-blue-100">Welcome back, {user?.username}!</p>
      </div>

      <div className="p-4">
        <Card>
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Balance Overview</h2>
          <div className="flex justify-around mb-4">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Income</p>
              <p className="text-2xl font-bold text-green-600">
                ${calculateTotalIncome().toFixed(2)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Expenses</p>
              <p className="text-2xl font-bold text-red-500">
                ${calculateTotalExpenses().toFixed(2)}
              </p>
            </div>
          </div>
          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-1">Net Balance</p>
            <p className="text-3xl font-bold text-gray-800">
              ${(calculateTotalIncome() - calculateTotalExpenses()).toFixed(2)}
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Money Sources</h2>
          <p className="text-base text-gray-700 mb-2">Total Sources: {sources.length}</p>
          {sources.length > 0 && (
            <>
              <p className="text-base text-gray-700 mb-2">Spending by Source:</p>
              {sources.map((source) => {
                const spending = calculateSpendingBySource()[source.id] || 0;
                return (
                  <div key={source.id} className="flex items-center py-2 px-2 my-1 bg-gray-50 rounded-md">
                    <span className="text-xl mr-3">{source.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{source.name}</p>
                      <p className="text-sm text-red-500 font-semibold mt-0.5">
                        ${spending.toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Recent Transactions</h2>
          {transactions.slice(0, 5).map((transaction) => {
            const transactionTags = tags.filter(t => transaction.tagIds.includes(t.id));
            return (
              <div key={transaction.id} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <div className="flex-1 mr-2">
                  <p className="text-base font-medium text-gray-800 mb-0.5">
                    {transaction.title}
                  </p>
                  {transaction.description && (
                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">
                      {transaction.description}
                    </p>
                  )}
                  {transactionTags.length > 0 && (
                    <div className="flex flex-wrap mt-1.5">
                      {transactionTags.map(tag => (
                        <div
                          key={tag.id}
                          className="flex items-center py-0.5 px-1.5 rounded-lg border bg-gray-50 mr-1.5 mb-1"
                          style={{ borderColor: tag.color }}
                        >
                          <span className="text-[10px] mr-0.5">{tag.icon}</span>
                          <span className="text-[11px] text-gray-700 font-medium">{tag.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <p
                  className={`text-base font-semibold ${
                    transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-500'
                  }`}
                >
                  {transaction.type === 'INCOME' ? '+' : '-'}${transaction.amount.toFixed(2)}
                </p>
              </div>
            );
          })}
          {transactions.length === 0 && (
            <p className="text-center text-gray-400 text-sm">No transactions yet</p>
          )}
        </Card>
      </div>
    </div>
  );
};
