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
          <p className="text-slate-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 overflow-auto">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 shadow-md">
        <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-base text-slate-300">Welcome back, {user?.username}!</p>
      </div>

      <div className="p-5">
        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">Balance Overview</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
              <p className="text-sm text-slate-600 mb-2 font-semibold">Income</p>
              <p className="text-3xl font-bold text-green-700">
                ${calculateTotalIncome().toFixed(2)}
              </p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-xl border border-red-200">
              <p className="text-sm text-slate-600 mb-2 font-semibold">Expenses</p>
              <p className="text-3xl font-bold text-red-700">
                ${calculateTotalExpenses().toFixed(2)}
              </p>
            </div>
          </div>
          <div className="text-center pt-5 border-t border-gray-200 bg-slate-50 rounded-xl p-5">
            <p className="text-sm text-slate-600 mb-2 font-semibold">Net Balance</p>
            <p className={`text-4xl font-bold ${
              (calculateTotalIncome() - calculateTotalExpenses()) >= 0 
                ? 'text-green-700' 
                : 'text-red-700'
            }`}>
              ${(calculateTotalIncome() - calculateTotalExpenses()).toFixed(2)}
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">Money Sources</h2>
          <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-gray-200">
            <p className="text-base text-slate-700 font-semibold">Total Sources: <span className="text-slate-900">{sources.length}</span></p>
          </div>
          {sources.length > 0 && (
            <>
              <p className="text-base text-slate-700 mb-4 font-semibold">Spending by Source:</p>
              <div className="space-y-3">
                {sources.map((source) => {
                  const spending = calculateSpendingBySource()[source.id] || 0;
                  return (
                    <div key={source.id} className="flex items-center py-3 px-4 bg-slate-50 rounded-xl border border-gray-100 hover:bg-slate-100 transition-colors duration-200">
                      <span className="text-2xl mr-4">{source.icon}</span>
                      <div className="flex-1">
                        <p className="text-base font-semibold text-slate-800">{source.name}</p>
                        <p className="text-sm text-slate-700 font-semibold mt-1">
                          ${spending.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">Recent Transactions</h2>
          {transactions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 text-base font-medium">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.slice(0, 5).map((transaction) => {
                const transactionTags = tags.filter(t => transaction.tagIds.includes(t.id));
                return (
                  <div key={transaction.id} className="flex justify-between items-start py-4 px-4 bg-slate-50 rounded-xl border border-gray-100 hover:bg-slate-100 transition-colors duration-200">
                    <div className="flex-1 mr-4">
                      <p className="text-base font-semibold text-slate-800 mb-1">
                        {transaction.title}
                      </p>
                      {transaction.description && (
                        <p className="text-xs text-slate-600 mt-1 line-clamp-1 font-medium">
                          {transaction.description}
                        </p>
                      )}
                      {transactionTags.length > 0 && (
                        <div className="flex flex-wrap mt-2 gap-1.5">
                          {transactionTags.map(tag => (
                            <div
                              key={tag.id}
                              className="flex items-center py-1 px-2 rounded-lg border bg-white mr-1.5"
                              style={{ borderColor: tag.color }}
                            >
                              <span className="text-xs mr-1">{tag.icon}</span>
                              <span className="text-xs text-slate-700 font-semibold">{tag.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <p
                      className={`text-lg font-bold flex-shrink-0 ${
                        transaction.type === 'INCOME' ? 'text-green-700' : 'text-red-700'
                      }`}
                    >
                      {transaction.type === 'INCOME' ? '+' : '-'}${transaction.amount.toFixed(2)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
