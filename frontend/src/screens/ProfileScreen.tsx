import React, { useState, useEffect } from 'react';
import { Button, Card, Input } from '../components';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../services/api';

export const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
  });

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const profile = await userApi.getProfile(user.id);
      setFormData({
        username: profile.username,
        email: profile.email,
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      window.alert('Error: Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!user) return;
    
    if (!formData.username.trim()) {
      window.alert('Validation Error: Username is required.');
      return;
    }
    
    if (!formData.email.trim()) {
      window.alert('Validation Error: Email is required.');
      return;
    }

    try {
      setSubmitting(true);
      await userApi.updateProfile(user.id, {
        username: formData.username.trim(),
        email: formData.email.trim(),
      });
      window.alert('Success: Profile updated successfully');
      // Reload profile to get updated data
      await loadProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      window.alert('Error: Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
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
          <p className="text-slate-600 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 overflow-auto">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 shadow-md">
        <h1 className="text-4xl font-bold text-white mb-2">Profile</h1>
        <p className="text-base text-slate-300">Manage your account settings</p>
      </div>

      <div className="p-5">
        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">Account Information</h2>
          
          <Input
            label="Username"
            value={formData.username}
            onChangeText={(text) => setFormData(prev => ({ ...prev, username: text }))}
            placeholder="Enter username"
          />
          
          <Input
            label="Email"
            value={formData.email}
            onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
            placeholder="Enter email"
            keyboardType="email-address"
          />
          
          <div className="mt-6">
            <Button
              title="Update Profile"
              onPress={handleUpdate}
              loading={submitting}
              disabled={submitting}
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">Account Details</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-4 px-4 bg-slate-50 rounded-xl border border-gray-100">
              <p className="text-sm text-slate-600 font-medium">User ID</p>
              <p className="text-sm font-bold text-slate-900">{user?.id}</p>
            </div>
            <div className="flex justify-between items-center py-4 px-4 bg-slate-50 rounded-xl border border-gray-100">
              <p className="text-sm text-slate-600 font-medium">Member Since</p>
              <p className="text-sm font-bold text-slate-900">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold mb-6 text-slate-800">Account Actions</h2>
          <div className="mt-2">
            <Button
              title="Logout"
              onPress={handleLogout}
              variant="danger"
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

