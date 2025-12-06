import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { LoginScreen } from '../LoginScreen';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';

// Mock the auth context
vi.mock('../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../context/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

// Mock the API
vi.mock('../../services/api', () => ({
  setAuthToken: vi.fn(),
  setOnUnauthorized: vi.fn(),
}));

// Mock window.alert
globalThis.alert = vi.fn();

describe('LoginScreen', () => {
  const mockLogin = vi.fn();
  const mockRegister = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      login: mockLogin,
      register: mockRegister,
      isLoading: false,
      error: null,
    });
  });

  it('renders login form', () => {
    render(<LoginScreen />);
    expect(screen.getByText('Expense Tracker')).toBeInTheDocument();
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('shows demo account section in login mode', () => {
    render(<LoginScreen />);
    expect(screen.getByText('🧑‍💻 Demo Account')).toBeInTheDocument();
    expect(screen.getByText('Use Demo Account')).toBeInTheDocument();
  });

  it('fills demo credentials when demo button is clicked', async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    
    const demoButton = screen.getByText('Use Demo Account');
    await user.click(demoButton);
    
    const usernameInput = screen.getByLabelText('Username') as HTMLInputElement;
    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    
    expect(usernameInput.value).toBe('developer');
    expect(passwordInput.value).toBe('developer123');
  });

  it('toggles to registration form', async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    
    const toggleButton = screen.getByText('Need an account? Register');
    await user.click(toggleButton);
    
    expect(screen.getByText('Create your account')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
    expect(screen.queryByText('🧑‍💻 Demo Account')).not.toBeInTheDocument();
  });

  it('toggles back to login form', async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    
    // Switch to registration
    await user.click(screen.getByText('Need an account? Register'));
    
    // Switch back to login
    await user.click(screen.getByText('Already have an account? Login'));
    
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
  });

  it('calls login when login button is clicked with valid credentials', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({});
    
    render(<LoginScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Login'));
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        username: 'testuser',
        password: 'password123',
      });
    });
  });

  it('calls register when register button is clicked with valid data', async () => {
    const user = userEvent.setup();
    mockRegister.mockResolvedValue({});
    
    render(<LoginScreen />);
    
    // Switch to registration
    await user.click(screen.getByText('Need an account? Register'));
    
    await user.type(screen.getByLabelText('Username'), 'newuser');
    await user.type(screen.getByLabelText('Email'), 'newuser@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
      });
    });
  });

  it('shows alert when registering without email', async () => {
    const user = userEvent.setup();
    const alertSpy = vi.spyOn(window, 'alert');
    
    render(<LoginScreen />);
    
    // Switch to registration
    await user.click(screen.getByText('Need an account? Register'));
    
    await user.type(screen.getByLabelText('Username'), 'newuser');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Error: Email is required');
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('displays error message from auth context', () => {
    (useAuth as any).mockReturnValue({
      login: mockLogin,
      register: mockRegister,
      isLoading: false,
      error: 'Invalid credentials',
    });
    
    render(<LoginScreen />);
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });

  it('shows loading state on button when isLoading is true', () => {
    (useAuth as any).mockReturnValue({
      login: mockLogin,
      register: mockRegister,
      isLoading: true,
      error: null,
    });
    
    render(<LoginScreen />);
    // When loading, the button shows a spinner instead of text
    // Find all buttons and check which one is disabled (the login button)
    const buttons = screen.getAllByRole('button');
    const loginButton = buttons.find(btn => {
      const buttonElement = btn as HTMLButtonElement;
      return buttonElement.disabled && buttonElement.querySelector('.animate-spin');
    });
    expect(loginButton).toBeDefined();
    expect(loginButton).toBeDisabled();
  });

  it('shows alert on login error', async () => {
    const user = userEvent.setup();
    const alertSpy = vi.spyOn(window, 'alert');
    const error = new Error('Login failed');
    (error as any).response = { data: { message: 'Invalid credentials' } };
    mockLogin.mockRejectedValue(error);
    
    render(<LoginScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Password'), 'wrongpassword');
    await user.click(screen.getByText('Login'));
    
    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Error: Invalid credentials');
    });
  });

  it('shows alert on registration error', async () => {
    const user = userEvent.setup();
    const alertSpy = vi.spyOn(window, 'alert');
    const error = new Error('Registration failed');
    (error as any).response = { data: { message: 'Username already exists' } };
    mockRegister.mockRejectedValue(error);
    
    render(<LoginScreen />);
    
    // Switch to registration
    await user.click(screen.getByText('Need an account? Register'));
    
    await user.type(screen.getByLabelText('Username'), 'existinguser');
    await user.type(screen.getByLabelText('Email'), 'existing@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Error: Username already exists');
    });
  });
});

