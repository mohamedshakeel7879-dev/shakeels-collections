import { useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button, Skeleton } from '../components/ui';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { orderApi } from '../services';
import { formatPrice } from '../utils/format';
import { PAYMENT_LABEL } from '../utils/orders';
import './OrderSuccess.css';

export default function OrderSuccess() {
  useDocumentTitle('Order confirmed');
  const { id } = useParams();
  const { data: order, loading, error } = useAsync(() => orderApi.get(id), [id]);

  return (
    <section className="section">
      <div className="container order-success">
        {loading ? (
          <Skeleton height={320} radius={12} />
        ) : error ? (
          <p className="form-error">{error}</p>
        ) : (
          <div className="order-success__card card">
            <CheckCircle2 size={64} strokeWidth={1.4} className="order-success__icon" aria-hidden="true" />
            <p className="eyebrow">Thank you, {order.shippingAddress.fullName.split(' ')[0]}!</p>
            <h1>Your order is confirmed</h1>
            <p className="text-muted">
              We've received your order and will start preparing it right away. A confirmation has been saved to your account.
            </p>
            <dl className="order-success__facts">
              <div>
                <dt>Order number</dt>
                <dd>{order.orderNumber}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>{PAYMENT_LABEL[order.paymentMethod]}</dd>
              </div>
              <div>
                <dt>Deliver to</dt>
                <dd>
                  {order.shippingAddress.city}, {order.shippingAddress.emirate}
                </dd>
              </div>
            </dl>
            <div className="order-success__actions">
              <Button to={`/account/orders/${order._id}`} variant="dark">Track your order</Button>
              <Button to="/shop" variant="outline">Continue shopping</Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
