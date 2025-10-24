import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Button, Input } from '../components';
import { useAuth } from '../context/AuthContext';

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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Budget Manager</Text>
        <Text style={styles.subtitle}>
          {isRegistering ? 'Create your account' : 'Sign in to your account'}
        </Text>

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
    marginBottom: 32,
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
