import React, { useState } from 'react';
import { Button, Input } from '../components';
import { useAuth } from '../context/AuthContext';
import { DEVELOPER_ACCOUNT } from '../services/mockData';

export const LoginScreen: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const { login, register, isLoading, error } = useAuth();

  const handleSubmit = async () => {
    try {
      if (isRegistering) {
        if (!email) {
          window.alert('Error: Email is required');
          return;
        }
        await register({ username, email, password });
      } else {
        await login({ username, password });
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'An error occurred';
      window.alert(`Error: ${errorMessage}`);
    }
  };

  const fillDemoCredentials = () => {
    setUsername(DEVELOPER_ACCOUNT.username);
    setPassword(DEVELOPER_ACCOUNT.password);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-2">Expense Tracker</h1>
        <p className="text-base text-gray-600 text-center mb-6">
          {isRegistering ? 'Create your account' : 'Sign in to your account'}
        </p>

        {!isRegistering && (
          <div className="bg-blue-100 border-2 border-blue-600 rounded-lg p-4 mb-6">
            <h2 className="text-base font-semibold text-blue-900 mb-2">🧑‍💻 Demo Account</h2>
            <p className="text-sm text-blue-900 mb-1">
              Username: <span className="font-mono font-bold text-blue-800">{DEVELOPER_ACCOUNT.username}</span>
            </p>
            <p className="text-sm text-blue-900 mb-4">
              Password: <span className="font-mono font-bold text-blue-800">{DEVELOPER_ACCOUNT.password}</span>
            </p>
            <Button
              title="Use Demo Account"
              onPress={fillDemoCredentials}
              variant="secondary"
            />
          </div>
        )}

        <div className="space-y-4">
          <Input
            label="Username"
            value={username}
            onChangeText={setUsername}
            placeholder="Enter username"
          />

          {isRegistering && (
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email"
              keyboardType="email-address"
            />
          )}

          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry
          />

          {error && <p className="text-red-500 text-center text-sm -mt-2">{error}</p>}

          <Button
            title={isRegistering ? 'Register' : 'Login'}
            onPress={handleSubmit}
            loading={isLoading}
          />

          <Button
            title={isRegistering ? 'Already have an account? Login' : 'Need an account? Register'}
            onPress={() => setIsRegistering(!isRegistering)}
            variant="secondary"
          />
        </div>
      </div>
    </div>
  );
};
