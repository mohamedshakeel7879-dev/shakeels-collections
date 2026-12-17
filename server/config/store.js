/** Store-wide business settings (AED). */
export const STORE = Object.freeze({
  currency: 'AED',
  freeShippingThreshold: 200, // orders at or above this (after discounts) ship free
  shippingFee: 15,
  lowStockThreshold: 5,
  maxQuantityPerItem: 10,
  /** Card payments need a payment gateway (e.g. Stripe, Telr, Network International). Set to true once connected. */
  onlinePaymentEnabled: false,
});
