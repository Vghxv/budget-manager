import { describe, it, expect } from 'vitest';
import { render, screen } from '../../test/utils';
import { Card } from '../Card';

describe('Card', () => {
  it('renders children', () => {
    render(
      <Card>
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('applies default className', () => {
    const { container } = render(
      <Card>
        <div>Content</div>
      </Card>
    );
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('bg-white', 'rounded-2xl', 'p-6', 'mb-5', 'shadow-sm');
  });

  it('applies custom className', () => {
    const { container } = render(
      <Card className="custom-class">
        <div>Content</div>
      </Card>
    );
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('custom-class');
  });

  it('combines default and custom className', () => {
    const { container } = render(
      <Card className="custom-class">
        <div>Content</div>
      </Card>
    );
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('bg-white', 'custom-class');
  });
});

