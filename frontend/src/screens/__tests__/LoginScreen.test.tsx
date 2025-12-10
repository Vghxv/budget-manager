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

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('LoginScreen', () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
    (useAuth as any).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: null,
    });
  });

  it('renders login form', () => {
    render(<LoginScreen />);
    expect(screen.getByText('Expense Tracker')).toBeInTheDocument();
    expect(screen.getByText('Sign in to manage your finances')).toBeInTheDocument();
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

  it('navigates to registration when register link is clicked', async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    
    const registerLink = screen.getByText('Need an account? Register');
    await user.click(registerLink);
    
    expect(mockNavigate).toHaveBeenCalledWith('/register');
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


  it('displays error message from auth context', () => {
    (useAuth as any).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: 'Invalid credentials',
    });
    
    render(<LoginScreen />);
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });

  it('shows loading state on button when isLoading is true', () => {
    (useAuth as any).mockReturnValue({
      login: mockLogin,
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

  it('displays field errors on login error', async () => {
    const user = userEvent.setup();
    const error = new Error('Login failed');
    (error as any).response = { 
      status: 401,
      data: { message: 'Invalid credentials' } 
    };
    mockLogin.mockRejectedValue(error);
    
    render(<LoginScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Password'), 'wrongpassword');
    await user.click(screen.getByText('Login'));
    
    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });
});

