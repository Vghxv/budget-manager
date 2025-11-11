import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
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
          Alert.alert('Error', 'Email is required');
          return;
        }
        await register({ username, email, password });
      } else {
        await login({ username, password });
      }
    } catch (err) {
      Alert.alert('Error', error || 'An error occurred');
    }
  };

  const fillDemoCredentials = () => {
    setUsername(DEVELOPER_ACCOUNT.username);
    setPassword(DEVELOPER_ACCOUNT.password);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Expense Tracker</Text>
        <Text style={styles.subtitle}>
          {isRegistering ? 'Create your account' : 'Sign in to your account'}
        </Text>

        {!isRegistering && (
          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>🧑‍💻 Demo Account</Text>
            <Text style={styles.demoText}>
              Username: <Text style={styles.demoCode}>{DEVELOPER_ACCOUNT.username}</Text>
            </Text>
            <Text style={styles.demoText}>
              Password: <Text style={styles.demoCode}>{DEVELOPER_ACCOUNT.password}</Text>
            </Text>
            <Button
              title="Use Demo Account"
              onPress={fillDemoCredentials}
              variant="secondary"
            />
          </View>
        )}

        <View style={styles.form}>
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

          {error && <Text style={styles.errorText}>{error}</Text>}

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
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  demoBox: {
    backgroundColor: '#dbeafe',
    borderWidth: 2,
    borderColor: '#3b82f6',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 8,
  },
  demoText: {
    fontSize: 14,
    color: '#1e40af',
    marginBottom: 4,
  },
  demoCode: {
    fontFamily: 'Courier New',
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  form: {
    gap: 16,
  },
  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    marginTop: -8,
  },
});
