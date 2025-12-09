import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Card } from '../components';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../services/api';
import type { User, Tag, Source, Transaction } from '../types';

type TabType = 'users' | 'tags' | 'sources' | 'transactions';

export const AdminScreen: React.FC = () => {
  const { user } = useAuth();
  
  // Redirect non-admins
  if (!user || user.role !== 0) {
    return <Navigate to="/dashboard" replace />;
  }
  
  const [activeTab, setActiveTab] = useState<TabType>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'users':
          setUsers(await adminApi.getAllUsers());
          break;
        case 'tags':
          setTags(await adminApi.getAllTags());
          break;
        case 'sources':
          setSources(await adminApi.getAllSources());
          break;
        case 'transactions':
          setTransactions(await adminApi.getAllTransactions());
          break;
      }
    } catch (error: any) {
      console.error('Error loading data:', error);
      window.alert(`Error: ${error?.response?.data?.message || error.message || 'Failed to load data'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setEditForm({ ...item });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleSave = async () => {
    if (!editingId) return;
    
    try {
      setLoading(true);
      switch (activeTab) {
        case 'users':
          await adminApi.updateUser(editingId, editForm);
          break;
        case 'tags':
          await adminApi.updateTag(editingId, editForm);
          break;
        case 'sources':
          await adminApi.updateSource(editingId, editForm);
          break;
        case 'transactions':
          await adminApi.updateTransaction(editingId, editForm);
          break;
      }
      await loadData();
      handleCancelEdit();
    } catch (error: any) {
      console.error('Error updating:', error);
      window.alert(`Error: ${error?.response?.data?.message || error.message || 'Failed to update'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      setLoading(true);
      switch (activeTab) {
        case 'users':
          await adminApi.deleteUser(id);
          break;
        case 'tags':
          await adminApi.deleteTag(id);
          break;
        case 'sources':
          await adminApi.deleteSource(id);
          break;
        case 'transactions':
          await adminApi.deleteTransaction(id);
          break;
      }
      await loadData();
    } catch (error: any) {
      console.error('Error deleting:', error);
      window.alert(`Error: ${error?.response?.data?.message || error.message || 'Failed to delete'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: number, role: number) => {
    try {
      setLoading(true);
      await adminApi.updateUserRole(userId, role);
      await loadData();
    } catch (error: any) {
      console.error('Error updating role:', error);
      window.alert(`Error: ${error?.response?.data?.message || error.message || 'Failed to update role'}`);
    } finally {
      setLoading(false);
    }
  };

  const renderUsersTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {users.map((user) => (
            <tr key={user.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.id}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === user.id ? (
                  <input
                    type="text"
                    value={editForm.username || ''}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  user.username
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === user.id ? (
                  <input
                    type="email"
                    value={editForm.email || ''}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  user.email
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === user.id ? (
                  <select
                    value={editForm.role ?? 2}
                    onChange={(e) => setEditForm({ ...editForm, role: parseInt(e.target.value) })}
                    className="border rounded px-2 py-1"
                  >
                    <option value={0}>Administrator</option>
                    <option value={1}>Developer</option>
                    <option value={2}>User</option>
                  </select>
                ) : (
                  <select
                    value={user.role ?? 2}
                    onChange={(e) => handleRoleChange(user.id, parseInt(e.target.value))}
                    className="border rounded px-2 py-1"
                  >
                    <option value={0}>Administrator</option>
                    <option value={1}>Developer</option>
                    <option value={2}>User</option>
                  </select>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {editingId === user.id ? (
                  <div className="flex gap-2">
                    <button onClick={handleSave} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Save</button>
                    <button onClick={handleCancelEdit} className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm">Cancel</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(user)} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Edit</button>
                    <button onClick={() => handleDelete(user.id)} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm">Delete</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderTagsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Color</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Icon</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {tags.map((tag) => (
            <tr key={tag.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{tag.id}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{tag.userId}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === tag.id ? (
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  tag.name
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === tag.id ? (
                  <select
                    value={editForm.type || 'EXPENSE'}
                    onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                    className="border rounded px-2 py-1"
                  >
                    <option value="EXPENSE">EXPENSE</option>
                    <option value="INCOME">INCOME</option>
                  </select>
                ) : (
                  tag.type
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === tag.id ? (
                  <input
                    type="text"
                    value={editForm.color || ''}
                    onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  <span style={{ color: tag.color }}>{tag.color}</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === tag.id ? (
                  <input
                    type="text"
                    value={editForm.icon || ''}
                    onChange={(e) => setEditForm({ ...editForm, icon: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  tag.icon
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {editingId === tag.id ? (
                  <div className="flex gap-2">
                    <button onClick={handleSave} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Save</button>
                    <button onClick={handleCancelEdit} className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm">Cancel</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(tag)} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Edit</button>
                    <button onClick={() => handleDelete(tag.id)} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm">Delete</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderSourcesTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Icon</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Color</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sources.map((source) => (
            <tr key={source.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{source.id}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{source.userId}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === source.id ? (
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  source.name
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === source.id ? (
                  <input
                    type="text"
                    value={editForm.icon || ''}
                    onChange={(e) => setEditForm({ ...editForm, icon: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  source.icon
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === source.id ? (
                  <input
                    type="text"
                    value={editForm.color || ''}
                    onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  <span style={{ color: source.color }}>{source.color}</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {editingId === source.id ? (
                  <div className="flex gap-2">
                    <button onClick={handleSave} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Save</button>
                    <button onClick={handleCancelEdit} className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm">Cancel</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(source)} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Edit</button>
                    <button onClick={() => handleDelete(source.id)} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm">Delete</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderTransactionsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.id}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.userId}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === transaction.id ? (
                  <input
                    type="text"
                    value={editForm.title || ''}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  transaction.title
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === transaction.id ? (
                  <input
                    type="number"
                    value={editForm.amount || ''}
                    onChange={(e) => setEditForm({ ...editForm, amount: parseFloat(e.target.value) })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  `$${transaction.amount.toFixed(2)}`
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === transaction.id ? (
                  <select
                    value={editForm.type || 'EXPENSE'}
                    onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                    className="border rounded px-2 py-1"
                  >
                    <option value="EXPENSE">EXPENSE</option>
                    <option value="INCOME">INCOME</option>
                  </select>
                ) : (
                  transaction.type
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {editingId === transaction.id ? (
                  <input
                    type="date"
                    value={editForm.date || ''}
                    onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  new Date(transaction.date).toLocaleDateString()
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {editingId === transaction.id ? (
                  <div className="flex gap-2">
                    <button onClick={handleSave} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Save</button>
                    <button onClick={handleCancelEdit} className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm">Cancel</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(transaction)} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Edit</button>
                    <button onClick={() => handleDelete(transaction.id)} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm">Delete</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 rounded-2xl shadow-md mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">Admin Panel</h1>
          <p className="text-base text-slate-300">Manage users, tags, sources, and transactions</p>
        </div>
        
        <div className="mb-6 border-b border-gray-200 bg-white rounded-xl p-2">
          <nav className="-mb-px flex space-x-8">
            {(['users', 'tags', 'sources', 'transactions'] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`${
                  activeTab === tab
                    ? 'border-slate-800 text-slate-900 font-bold'
                    : 'border-transparent text-gray-500 hover:text-slate-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-sm capitalize transition-colors duration-200`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        <Card>
          {loading ? (
            <div className="text-center py-12">
              <div className="flex flex-col items-center">
                <svg
                  className="animate-spin h-10 w-10 text-slate-600 mb-3"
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
                <p className="text-slate-600 font-medium">Loading...</p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'users' && renderUsersTable()}
              {activeTab === 'tags' && renderTagsTable()}
              {activeTab === 'sources' && renderSourcesTable()}
              {activeTab === 'transactions' && renderTransactionsTable()}
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

