/** Labels and badge colours for order statuses, shared by customer and admin pages. */
export const ORDER_STATUS = {
  pending: { label: 'Pending', variant: 'warning' },
  processing: { label: 'Processing', variant: 'info' },
  shipped: { label: 'Shipped', variant: 'gold' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

export const TRACKING_STEPS = ['pending', 'processing', 'shipped', 'delivered'];

export const PAYMENT_LABEL = { COD: 'Cash on Delivery', ONLINE: 'Online payment' };

export const PAYMENT_STATUS = {
  pending: { label: 'Awaiting payment', variant: 'warning' },
  paid: { label: 'Paid', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },
  refunded: { label: 'Refunded', variant: 'muted' },
};
