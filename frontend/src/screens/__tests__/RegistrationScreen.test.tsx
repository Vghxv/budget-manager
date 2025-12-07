import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { RegistrationScreen } from '../RegistrationScreen';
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

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('RegistrationScreen', () => {
  const mockRegister = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
    (useAuth as any).mockReturnValue({
      register: mockRegister,
      isLoading: false,
      error: null,
    });
  });

  it('renders registration form', () => {
    render(<RegistrationScreen />);
    expect(screen.getByText('Expense Tracker')).toBeInTheDocument();
    expect(screen.getByText('Create your account')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
  });

  it('calls register when register button is clicked with valid data', async () => {
    const user = userEvent.setup();
    mockRegister.mockResolvedValue({});
    
    render(<RegistrationScreen />);
    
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

  it('shows error for missing username', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Username is required')).toBeInTheDocument();
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows error for username too short', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'ab');
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Username must be at least 3 characters')).toBeInTheDocument();
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows error for missing email', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows error for invalid email format', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Email'), 'invalid-email');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Invalid email format')).toBeInTheDocument();
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows error for missing password', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows error for password too short', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), '12345');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument();
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows multiple field errors when multiple fields are invalid', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'ab');
    await user.type(screen.getByLabelText('Email'), 'invalid-email');
    await user.type(screen.getByLabelText('Password'), '123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Username must be at least 3 characters')).toBeInTheDocument();
      expect(screen.getByText('Invalid email format')).toBeInTheDocument();
      expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument();
    });
    
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('clears field error when user starts typing', async () => {
    const user = userEvent.setup();
    
    render(<RegistrationScreen />);
    
    // Trigger validation error
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Username is required')).toBeInTheDocument();
    });
    
    // Start typing in username field
    await user.type(screen.getByLabelText('Username'), 't');
    
    await waitFor(() => {
      expect(screen.queryByText('Username is required')).not.toBeInTheDocument();
    });
  });

  it('displays error message from auth context', () => {
    (useAuth as any).mockReturnValue({
      register: mockRegister,
      isLoading: false,
      error: 'Registration failed',
    });
    
    render(<RegistrationScreen />);
    expect(screen.getByText('Registration failed')).toBeInTheDocument();
  });

  it('displays field errors from API response', async () => {
    const user = userEvent.setup();
    const error = new Error('Validation failed');
    (error as any).response = {
      status: 400,
      data: {
        username: 'Username already exists',
        email: 'Email already in use',
      },
    };
    mockRegister.mockRejectedValue(error);
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'existinguser');
    await user.type(screen.getByLabelText('Email'), 'existing@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(screen.getByText('Username already exists')).toBeInTheDocument();
      expect(screen.getByText('Email already in use')).toBeInTheDocument();
    });
  });

  it('navigates to dashboard on successful registration', async () => {
    const user = userEvent.setup();
    mockRegister.mockResolvedValue({});
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), 'newuser');
    await user.type(screen.getByLabelText('Email'), 'newuser@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('navigates to login when login link is clicked', async () => {
    const user = userEvent.setup();
    render(<RegistrationScreen />);
    
    const loginLink = screen.getByText('Already have an account? Login');
    await user.click(loginLink);
    
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('shows loading state on button when isLoading is true', () => {
    (useAuth as any).mockReturnValue({
      register: mockRegister,
      isLoading: true,
      error: null,
    });
    
    render(<RegistrationScreen />);
    // When loading, the button shows a spinner instead of text
    const buttons = screen.getAllByRole('button');
    const registerButton = buttons.find(btn => {
      const buttonElement = btn as HTMLButtonElement;
      return buttonElement.disabled && buttonElement.querySelector('.animate-spin');
    });
    expect(registerButton).toBeDefined();
    expect(registerButton).toBeDisabled();
  });

  it('trims whitespace from username and email before submission', async () => {
    const user = userEvent.setup();
    mockRegister.mockResolvedValue({});
    
    render(<RegistrationScreen />);
    
    await user.type(screen.getByLabelText('Username'), '  testuser  ');
    await user.type(screen.getByLabelText('Email'), '  test@example.com  ');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByText('Register'));
    
    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });
});

