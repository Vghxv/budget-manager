import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '../components';
import { useAuth } from '../context/AuthContext';
import { DEVELOPER_ACCOUNT } from '../services/mockData';

interface FieldErrors {
  username?: string;
  password?: string;
  message?: string;
}

export const LoginScreen: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    // Clear previous errors
    setFieldErrors({});
    
    try {
      await login({ username, password });
    } catch (err: any) {
      // Handle validation errors (field-specific)
      if (err?.response?.status === 400 && err?.response?.data) {
        const errorData = err.response.data;
        
        // Check if it's a validation error with field names
        if (errorData.username || errorData.password) {
          setFieldErrors({
            username: errorData.username,
            password: errorData.password,
          });
        } else if (errorData.message) {
          // Business logic error
          setFieldErrors({ message: errorData.message });
        } else {
          setFieldErrors({ message: 'An error occurred' });
        }
      } else if (err?.response?.status === 401) {
        // Login failed - could be validation or invalid credentials
        if (err?.response?.data) {
          const errorData = err.response.data;
          if (errorData.username || errorData.password) {
            setFieldErrors({
              username: errorData.username,
              password: errorData.password,
            });
          } else {
            setFieldErrors({ message: errorData.message || 'Invalid credentials' });
          }
        } else {
          setFieldErrors({ message: 'Invalid credentials' });
        }
      } else {
        // Other errors
        setFieldErrors({ 
          message: err?.response?.data?.message || err?.message || 'An error occurred' 
        });
      }
    }
  };

  const fillDemoCredentials = () => {
    setUsername(DEVELOPER_ACCOUNT.username);
    setPassword(DEVELOPER_ACCOUNT.password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Expense Tracker</h1>
          <p className="text-base text-slate-600 font-medium">Sign in to manage your finances</p>
        </div>

        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-5 mb-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">🧑‍💻 Demo Account</h2>
          <p className="text-sm text-slate-700 mb-2 font-medium">
            Username: <span className="font-mono font-bold text-slate-900">{DEVELOPER_ACCOUNT.username}</span>
          </p>
          <p className="text-sm text-slate-700 mb-4 font-medium">
            Password: <span className="font-mono font-bold text-slate-900">{DEVELOPER_ACCOUNT.password}</span>
          </p>
          <Button
            title="Use Demo Account"
            onPress={fillDemoCredentials}
            variant="secondary"
          />
        </div>

        <div className="space-y-4">
          <div>
            <Input
              label="Username"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                // Clear error when user starts typing
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({ ...prev, username: undefined }));
                }
              }}
              placeholder="Enter username"
              error={fieldErrors.username}
            />
          </div>

          <div>
            <Input
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                // Clear error when user starts typing
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Enter password"
              secureTextEntry
              error={fieldErrors.password}
            />
          </div>

          {(error || fieldErrors.message) && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 -mt-2">
              <p className="text-red-700 text-center text-sm font-medium">
                {fieldErrors.message || error}
              </p>
            </div>
          )}

          <Button title="Login" onPress={handleSubmit} loading={isLoading} />

          <Button
            title="Need an account? Register"
            onPress={() => navigate('/register')}
            variant="secondary"
          />
        </div>
      </div>
    </div>
  );
};
