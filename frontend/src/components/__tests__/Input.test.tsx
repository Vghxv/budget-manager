import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { Input } from '../Input';

describe('Input', () => {
  it('renders with label', () => {
    render(
      <Input
        label="Username"
        value=""
        onChangeText={() => {}}
      />
    );
    expect(screen.getByText('Username')).toBeInTheDocument();
  });

  it('renders input field', () => {
    render(
      <Input
        label="Username"
        value=""
        onChangeText={() => {}}
      />
    );
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
  });

  it('displays value', () => {
    render(
      <Input
        label="Username"
        value="testuser"
        onChangeText={() => {}}
      />
    );
    const input = screen.getByLabelText('Username') as HTMLInputElement;
    expect(input.value).toBe('testuser');
  });

  it('calls onChangeText when value changes', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Input
        label="Username"
        value=""
        onChangeText={handleChange}
      />
    );
    
    const input = screen.getByLabelText('Username');
    await user.type(input, 'test');
    expect(handleChange).toHaveBeenCalledTimes(4); // Once per character
  });

  it('renders placeholder', () => {
    render(
      <Input
        label="Username"
        value=""
        onChangeText={() => {}}
        placeholder="Enter username"
      />
    );
    expect(screen.getByPlaceholderText('Enter username')).toBeInTheDocument();
  });

  it('renders password input when secureTextEntry is true', () => {
    render(
      <Input
        label="Password"
        value=""
        onChangeText={() => {}}
        secureTextEntry
      />
    );
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    expect(input.type).toBe('password');
  });

  it('renders email input when keyboardType is email-address', () => {
    render(
      <Input
        label="Email"
        value=""
        onChangeText={() => {}}
        keyboardType="email-address"
      />
    );
    const input = screen.getByLabelText('Email') as HTMLInputElement;
    expect(input.type).toBe('email');
  });

  it('renders number input when keyboardType is numeric', () => {
    render(
      <Input
        label="Amount"
        value=""
        onChangeText={() => {}}
        keyboardType="numeric"
      />
    );
    const input = screen.getByLabelText('Amount') as HTMLInputElement;
    expect(input.type).toBe('number');
  });

  it('displays error message', () => {
    render(
      <Input
        label="Username"
        value=""
        onChangeText={() => {}}
        error="Username is required"
      />
    );
    expect(screen.getByText('Username is required')).toBeInTheDocument();
  });

  it('applies error styles when error is present', () => {
    const { container } = render(
      <Input
        label="Username"
        value=""
        onChangeText={() => {}}
        error="Error message"
      />
    );
    const input = container.querySelector('input');
    expect(input).toHaveClass('border-red-400');
  });

  it('applies default styles when no error', () => {
    const { container } = render(
      <Input
        label="Username"
        value=""
        onChangeText={() => {}}
      />
    );
    const input = container.querySelector('input');
    expect(input).toHaveClass('border-gray-300');
    expect(input).not.toHaveClass('border-red-500');
  });
});

