import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';

describe('Button', () => {
  it('renders with title', () => {
    render(<Button title="Click me" onPress={() => {}} />);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onPress when clicked', async () => {
    const user = userEvent.setup();
    const handlePress = vi.fn();
    render(<Button title="Click me" onPress={handlePress} />);
    
    await user.click(screen.getByText('Click me'));
    expect(handlePress).toHaveBeenCalledTimes(1);
  });

  it('renders primary variant by default', () => {
    const { container } = render(<Button title="Primary" onPress={() => {}} />);
    const button = container.querySelector('button');
    expect(button).toHaveClass('bg-blue-600');
  });

  it('renders secondary variant', () => {
    const { container } = render(
      <Button title="Secondary" onPress={() => {}} variant="secondary" />
    );
    const button = container.querySelector('button');
    expect(button).toHaveClass('bg-slate-500');
  });

  it('renders danger variant', () => {
    const { container } = render(
      <Button title="Danger" onPress={() => {}} variant="danger" />
    );
    const button = container.querySelector('button');
    expect(button).toHaveClass('bg-red-500');
  });

  it('disables button when disabled prop is true', async () => {
    const user = userEvent.setup();
    const handlePress = vi.fn();
    render(<Button title="Disabled" onPress={handlePress} disabled />);
    
    const button = screen.getByText('Disabled');
    expect(button).toBeDisabled();
    
    await user.click(button);
    expect(handlePress).not.toHaveBeenCalled();
  });

  it('shows loading state', () => {
    render(<Button title="Loading" onPress={() => {}} loading />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button.querySelector('svg')).toBeInTheDocument();
    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
  });

  it('disables button when loading', async () => {
    const user = userEvent.setup();
    const handlePress = vi.fn();
    render(<Button title="Loading" onPress={handlePress} loading />);
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    
    await user.click(button);
    expect(handlePress).not.toHaveBeenCalled();
  });

  it('applies disabled styles when disabled', () => {
    const { container } = render(
      <Button title="Disabled" onPress={() => {}} disabled />
    );
    const button = container.querySelector('button');
    expect(button).toHaveClass('bg-gray-400', 'cursor-not-allowed');
  });
});

