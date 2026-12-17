import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import { Badge, Button, Modal, Skeleton } from '../../components/ui';
import { ProductImage } from '../../components/product';
import OrderSummary from '../../components/product/OrderSummary';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { orderApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/format';
import { ORDER_STATUS, PAYMENT_LABEL, PAYMENT_STATUS, TRACKING_STEPS } from '../../utils/orders';
import './Orders.css';

/** Order tracking timeline: Pending → Processing → Shipped → Delivered (or Cancelled). */
export function OrderTimeline({ order }) {
  if (order.status === 'cancelled') {
    return (
      <div className="timeline timeline--cancelled">
        <span className="timeline__dot"><X size={16} /></span>
        <div>
          <strong>Order cancelled</strong>
          <p className="text-muted">{order.cancelledAt ? formatDate(order.cancelledAt) : ''}</p>
        </div>
      </div>
    );
  }
  const current = TRACKING_STEPS.indexOf(order.status);
  return (
    <ol className="timeline">
      {TRACKING_STEPS.map((step, i) => {
        const event = [...(order.statusHistory || [])].reverse().find((h) => h.status === step);
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={step} className={`timeline__step is-${state}`}>
            <span className="timeline__dot">{i <= current ? <Check size={16} /> : i + 1}</span>
            <strong>{ORDER_STATUS[step].label}</strong>
            <small>{event ? formatDate(event.date) : ''}</small>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const { data: order, loading, error, setData } = useAsync(() => orderApi.get(id), [id]);
  const [confirm, setConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  useDocumentTitle(order ? `Order ${order.orderNumber}` : 'Order');

  if (loading) return <Skeleton height={400} radius={12} />;
  if (error) return <p className="form-error">{error}</p>;

  const cancel = async () => {
    setCancelling(true);
    try {
      const res = await orderApi.cancel(order._id);
      setData(res.data);
      toast.success(res.message);
      setConfirm(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const s = ORDER_STATUS[order.status];
  const pay = PAYMENT_STATUS[order.paymentStatus];
  const a = order.shippingAddress;

  return (
    <>
      <Link to="/account/orders" className="back-link">
        <ArrowLeft size={16} /> All orders
      </Link>
      <div className="card order-detail__head">
        <div>
          <p className="eyebrow">Order</p>
          <h2>{order.orderNumber}</h2>
          <p className="text-muted">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <Badge variant={s.variant}>{s.label}</Badge>
      </div>

      <section className="card">
        <h3 className="order-detail__h">Tracking</h3>
        <OrderTimeline order={order} />
      </section>

      <div className="order-detail__grid">
        <section className="card">
          <h3 className="order-detail__h">Items</h3>
          <ul className="order-items">
            {order.items.map((i) => (
              <li key={`${i.product}-${i.size}-${i.color}`}>
                <Link to={`/product/${i.product}`}>
                  <ProductImage src={i.image} alt="" />
                </Link>
                <div>
                  <Link to={`/product/${i.product}`} className="order-items__name">{i.name}</Link>
                  <small className="text-muted">
                    {[i.size && `Size ${i.size}`, i.color, `Qty ${i.quantity}`].filter(Boolean).join(' · ')}
                  </small>
                </div>
                <strong>{formatPrice(i.unitPrice * i.quantity)}</strong>
              </li>
            ))}
          </ul>
        </section>

        <div className="order-detail__side">
          <OrderSummary
            title="Payment"
            totals={{ subtotal: order.subtotal, discount: order.discount, shippingFee: order.shippingFee, total: order.total }}
          >
            <p className="order-detail__pay">
              {PAYMENT_LABEL[order.paymentMethod]} <Badge variant={pay.variant}>{pay.label}</Badge>
            </p>
          </OrderSummary>
          <section className="card order-detail__address">
            <h3 className="order-detail__h">Delivery address</h3>
            <p>
              <strong>{a.fullName}</strong>
              <br />
              {a.address}
              <br />
              {a.city}, {a.emirate}, UAE
              <br />
              {a.phone}
              <br />
              {a.email}
            </p>
            {a.notes && <p className="text-muted">Note: {a.notes}</p>}
          </section>
          {order.status === 'pending' && (
            <Button variant="outline" fullWidth onClick={() => setConfirm(true)}>
              Cancel this order
            </Button>
          )}
        </div>
      </div>

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Cancel this order?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirm(false)}>Keep order</Button>
            <Button variant="danger" onClick={cancel} loading={cancelling}>Yes, cancel it</Button>
          </>
        }
      >
        <p>Order {order.orderNumber} will be cancelled. This can't be undone.</p>
      </Modal>
    </>
  );
}
