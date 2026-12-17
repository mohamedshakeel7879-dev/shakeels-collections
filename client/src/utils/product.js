import { discountPercent } from './format';

/** URL of a product's details page. Kept in one place so it can change without touching components. */
export function productUrl(product) {
  return `/product/${product._id}`;
}

/** The price the customer actually pays. */
export function effectivePrice(product) {
  const { price, discountPrice } = product;
  return discountPrice && discountPrice < price ? discountPrice : price;
}

export function productDiscount(product) {
  return discountPercent(product.price, product.discountPrice);
}

export const LOW_STOCK_THRESHOLD = 5;

/**
 * Availability shown on cards and the product page.
 * → { key: 'in' | 'low' | 'out', label, variant }
 */
export function stockStatus(stock) {
  const n = Number(stock) || 0;
  if (n <= 0) return { key: 'out', label: 'Out of stock', variant: 'danger' };
  if (n <= LOW_STOCK_THRESHOLD) return { key: 'low', label: `Only ${n} left`, variant: 'warning' };
  return { key: 'in', label: 'In stock', variant: 'success' };
}
