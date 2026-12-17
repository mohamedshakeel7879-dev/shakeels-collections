import { BRAND } from './constants';

const priceFormatter = new Intl.NumberFormat('en-AE', {
  style: 'currency',
  currency: BRAND.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 149 → "AED 149" */
export function formatPrice(amount) {
  return priceFormatter.format(Number(amount) || 0);
}

/** Percentage saved, rounded: (200, 150) → 25 */
export function discountPercent(price, discountPrice) {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-AE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
