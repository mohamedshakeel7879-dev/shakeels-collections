import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './renderWithProviders';
import {
  Button,
  Input,
  PasswordInput,
  Modal,
  QuantitySelector,
  StarRating,
  getPageItems,
} from '../components/ui';
import { useToast } from '../context/ToastContext';

describe('Button', () => {
  it('renders a link when given `to`', () => {
    renderWithProviders(<Button to="/shop">Shop Now</Button>);
    expect(screen.getByRole('link', { name: 'Shop Now' })).toHaveAttribute('href', '/shop');
  });

  it('is disabled and busy while loading', () => {
    renderWithProviders(<Button loading>Save</Button>);
    const btn = screen.getByRole('button', { name: 'Save' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });
});

describe('Form fields', () => {
  it('links the label and the error message to the input', () => {
    renderWithProviders(<Input label="Email" error="Please enter a valid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Please enter a valid email');
  });

  it('shows and hides the password', async () => {
    renderWithProviders(<PasswordInput />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });
});

describe('QuantitySelector', () => {
  function Harness() {
    const [qty, setQty] = useState(1);
    return <QuantitySelector value={qty} onChange={setQty} max={3} />;
  }

  it('never goes below 1 or above the stock limit', async () => {
    renderWithProviders(<Harness />);
    const input = screen.getByRole('spinbutton');
    const minus = screen.getByRole('button', { name: 'Decrease quantity' });
    const plus = screen.getByRole('button', { name: 'Increase quantity' });

    expect(minus).toBeDisabled();
    await userEvent.click(plus);
    await userEvent.click(plus);
    await userEvent.click(plus); // ignored, max is 3
    expect(input).toHaveValue(3);
    expect(plus).toBeDisabled();
  });
});

describe('StarRating', () => {
  it('announces the rating to screen readers', () => {
    renderWithProviders(<StarRating value={4.3} count={27} />);
    expect(screen.getByText('Rated 4.3 out of 5, 27 reviews')).toBeInTheDocument();
  });

  it('lets the customer choose a rating', async () => {
    const onChange = vi.fn();
    renderWithProviders(<StarRating value={0} onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: '4 stars' }));
    expect(onChange).toHaveBeenCalledWith(4);
  });
});

describe('Modal', () => {
  it('opens as a dialog and closes on Escape', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Modal open onClose={onClose} title="Size Guide">
        <p>Content</p>
      </Modal>
    );
    expect(screen.getByRole('dialog', { name: 'Size Guide' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Toasts', () => {
  function Trigger() {
    const toast = useToast();
    return (
      <button type="button" onClick={() => toast.success('Added to cart')}>
        Go
      </button>
    );
  }

  it('shows a message that can be dismissed', async () => {
    renderWithProviders(<Trigger />);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(screen.getByRole('status')).toHaveTextContent('Added to cart');
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('Added to cart')).not.toBeInTheDocument();
  });
});

describe('Pagination', () => {
  it('collapses long page ranges', () => {
    expect(getPageItems(5, 12)).toEqual([1, '…', 4, 5, 6, '…', 12]);
    expect(getPageItems(1, 12)).toEqual([1, 2, '…', 12]);
    expect(getPageItems(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });
});
