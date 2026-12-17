import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './renderWithProviders';
import { ProductCard, Price } from '../components/product';
import { stockStatus, effectivePrice } from '../utils/product';

const shirt = {
  _id: 'p1',
  name: 'Oxford Shirt',
  subcategoryName: 'Shirts',
  images: [],
  price: 200,
  discountPrice: 150,
  rating: 4.5,
  numReviews: 10,
  stock: 12,
  isNewArrival: true,
};

describe('Price', () => {
  it('shows sale price, original price and percentage', () => {
    renderWithProviders(<Price price={200} discountPrice={150} />);
    expect(screen.getByText(/150/)).toBeInTheDocument();
    expect(screen.getByText(/200/).closest('s')).toBeInTheDocument();
    expect(screen.getByText('-25%')).toBeInTheDocument();
  });

  it('ignores a "discount" that is not lower than the price', () => {
    renderWithProviders(<Price price={200} discountPrice={250} />);
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });
});

describe('ProductCard', () => {
  it('shows every field the brief asks for', () => {
    renderWithProviders(<ProductCard product={shirt} onToggleWishlist={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Oxford Shirt' })).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText('-25%')).toBeInTheDocument(); // discount badge
    expect(screen.getByText('In stock')).toBeInTheDocument();
    expect(screen.getByText(/Rated 4.5 out of 5/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View details of Oxford Shirt' })).toHaveAttribute('href', '/product/p1');
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Add Oxford Shirt to wishlist' })).toBeInTheDocument();
  });

  it('reports Add to Cart and wishlist clicks to the parent', async () => {
    const onAddToCart = vi.fn();
    const onToggleWishlist = vi.fn();
    renderWithProviders(
      <ProductCard product={shirt} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} isWishlisted />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Add to Cart' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove Oxford Shirt from wishlist' }));
    expect(onAddToCart).toHaveBeenCalledWith(shirt);
    expect(onToggleWishlist).toHaveBeenCalledWith(shirt);
  });

  it('blocks Add to Cart when sold out', () => {
    renderWithProviders(<ProductCard product={{ ...shirt, stock: 0 }} />);
    expect(screen.getByRole('button', { name: 'Sold Out' })).toBeDisabled();
    expect(screen.getByText('Out of stock')).toBeInTheDocument();
  });
});

describe('product helpers', () => {
  it('works out stock status', () => {
    expect(stockStatus(0).key).toBe('out');
    expect(stockStatus(3)).toMatchObject({ key: 'low', label: 'Only 3 left' });
    expect(stockStatus(40).key).toBe('in');
  });

  it('uses the discount price only when it is lower', () => {
    expect(effectivePrice({ price: 100, discountPrice: 80 })).toBe(80);
    expect(effectivePrice({ price: 100, discountPrice: null })).toBe(100);
    expect(effectivePrice({ price: 100, discountPrice: 120 })).toBe(100);
  });
});
