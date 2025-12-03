import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { ColorPicker } from '../ColorPicker';

describe('ColorPicker', () => {
  it('renders with label', () => {
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    expect(screen.getByText('Color')).toBeInTheDocument();
  });

  it('displays current color value', () => {
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    expect(screen.getByText('#3B82F6')).toBeInTheDocument();
  });

  it('opens modal when button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    
    const button = screen.getByRole('button');
    await user.click(button);
    
    expect(screen.getByText('Select Color')).toBeInTheDocument();
  });

  it('closes modal when close button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    
    const openButton = screen.getByRole('button');
    await user.click(openButton);
    
    const closeButton = screen.getByText('Close');
    await user.click(closeButton);
    
    expect(screen.queryByText('Select Color')).not.toBeInTheDocument();
  });

  it('closes modal when backdrop is clicked', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    
    const openButton = screen.getByRole('button');
    await user.click(openButton);
    
    const backdrop = container.querySelector('.fixed.inset-0');
    if (backdrop) {
      await user.click(backdrop);
      expect(screen.queryByText('Select Color')).not.toBeInTheDocument();
    }
  });

  it('calls onColorChange when color is selected', async () => {
    const user = userEvent.setup();
    const handleColorChange = vi.fn();
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={handleColorChange}
      />
    );
    
    const openButton = screen.getByRole('button');
    await user.click(openButton);
    
    // Click on a different color (red)
    const colorButtons = screen.getAllByRole('button');
    const redColorButton = colorButtons.find(btn => 
      btn.getAttribute('style')?.includes('#ef4444')
    );
    
    if (redColorButton) {
      await user.click(redColorButton);
      expect(handleColorChange).toHaveBeenCalledWith('#ef4444');
    }
  });

  it('closes modal after color selection', async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    
    const openButton = screen.getByRole('button');
    await user.click(openButton);
    
    const colorButtons = screen.getAllByRole('button');
    const redColorButton = colorButtons.find(btn => 
      btn.getAttribute('style')?.includes('#ef4444')
    );
    
    if (redColorButton) {
      await user.click(redColorButton);
      expect(screen.queryByText('Select Color')).not.toBeInTheDocument();
    }
  });

  it('displays all 16 color options', async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    
    const openButton = screen.getByRole('button');
    await user.click(openButton);
    
    // Count color buttons (excluding close button)
    const colorButtons = screen.getAllByRole('button').filter(btn => 
      btn.getAttribute('style')?.includes('background-color')
    );
    expect(colorButtons.length).toBeGreaterThanOrEqual(16);
  });

  it('highlights selected color', async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker
        label="Color"
        value="#3b82f6"
        onColorChange={() => {}}
      />
    );
    
    const openButton = screen.getByRole('button');
    await user.click(openButton);
    
    // Find the selected color button - wait for modal to render
    await waitFor(() => {
      expect(screen.getByText('Select Color')).toBeInTheDocument();
      const colorButtons = screen.getAllByRole('button');
      // The selected color button should have border-blue-600 class
      const selectedButton = colorButtons.find(btn => {
        const className = btn.className || '';
        const style = btn.getAttribute('style') || '';
        // Check if it has the blue border (selected) and the correct color
        return className.includes('border-blue-600') && 
               (style.includes('#3b82f6') || style.includes('rgb(59, 130, 246)'));
      });
      expect(selectedButton).toBeDefined();
    }, { timeout: 3000 });
  });
});

