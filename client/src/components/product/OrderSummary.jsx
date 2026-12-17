import { formatPrice } from '../../utils/format';
import './OrderSummary.css';

/** Subtotal / discount / delivery / total box used by the cart, checkout and order pages. */
export default function OrderSummary({ totals, title = 'Order Summary', children, footer }) {
  const remaining = Math.max(0, (totals.freeShippingThreshold || 200) - (totals.subtotal - totals.discount));
  return (
    <aside className="summary card" aria-label={title}>
      <h2 className="summary__title">{title}</h2>
      {children}
      <dl className="summary__rows">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 && (
          <div className="summary__discount">
            <dt>Discount</dt>
            <dd>−{formatPrice(totals.discount)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery</dt>
          <dd>{totals.shippingFee ? formatPrice(totals.shippingFee) : <span className="summary__free">Free</span>}</dd>
        </div>
        <div className="summary__total">
          <dt>Total</dt>
          <dd>{formatPrice(totals.total)}</dd>
        </div>
      </dl>
      {totals.freeShippingThreshold && totals.itemCount > 0 && remaining > 0 && (
        <div className="summary__progress">
          <p>
            Add <strong>{formatPrice(remaining)}</strong> more for free delivery
          </p>
          <span>
            <span style={{ width: `${Math.min(100, ((totals.subtotal - totals.discount) / totals.freeShippingThreshold) * 100)}%` }} />
          </span>
        </div>
      )}
      {footer}
    </aside>
  );
}
