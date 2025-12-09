import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input } from '../components';
import { useAuth } from '../context/AuthContext';

interface FieldErrors {
  username?: string;
  email?: string;
  password?: string;
  message?: string;
}

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const RegistrationScreen: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { register, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const validateForm = (): boolean => {
    const errors: FieldErrors = {};

    // Check for missing required fields
    if (!username.trim()) {
      errors.username = 'Username is required';
    } else if (username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!validateEmail(email.trim())) {
      errors.email = 'Invalid email format';
    }

    if (!password.trim()) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    // Clear previous errors
    setFieldErrors({});

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    try {
      await register({ username: username.trim(), email: email.trim(), password });
      // Registration successful, navigate to dashboard (AuthContext handles login automatically)
      navigate('/dashboard');
    } catch (err: any) {
      // Handle validation errors (field-specific)
      if (err?.response?.status === 400 && err?.response?.data) {
        const errorData = err.response.data;

        // Check if it's a validation error with field names
        if (errorData.username || errorData.email || errorData.password) {
          setFieldErrors({
            username: errorData.username,
            email: errorData.email,
            password: errorData.password,
          });
        } else if (errorData.message) {
          // Business logic error (e.g., "Username already exists")
          setFieldErrors({ message: errorData.message });
        } else {
          setFieldErrors({ message: 'An error occurred' });
        }
      } else {
        // Other errors
        setFieldErrors({
          message: err?.response?.data?.message || err?.message || 'An error occurred',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Expense Tracker</h1>
          <p className="text-base text-slate-600 font-medium">Create your account</p>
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
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                // Clear error when user starts typing
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="Enter email"
              keyboardType="email-address"
              error={fieldErrors.email}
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

          <Button title="Register" onPress={handleSubmit} loading={isLoading} />

          <Button
            title="Already have an account? Login"
            onPress={() => navigate('/login')}
            variant="secondary"
          />
        </div>
      </div>
    </div>
  );
};

