import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Cog, Truck, PackageCheck, XCircle, Mail, Phone } from 'lucide-react';
import { Badge, Button, Input, Skeleton } from '../../components/ui';
import { ProductImage } from '../../components/product';
import OrderSummary from '../../components/product/OrderSummary';
import { ConfirmDialog, PageHeader } from '../../components/admin/AdminUI';
import { OrderTimeline } from '../account/OrderDetail';
import useAsync from '../../hooks/useAsync';
import { adminApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/format';
import { ORDER_STATUS, PAYMENT_LABEL, PAYMENT_STATUS } from '../../utils/orders';
import '../account/Orders.css';

const NEXT = {
  pending: ['processing', 'shipped', 'delivered'],
  processing: ['shipped', 'delivered'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};
const ACTION = {
  processing: { label: 'Mark as processing', icon: Cog },
  shipped: { label: 'Mark as shipped', icon: Truck },
  delivered: { label: 'Mark as delivered', icon: PackageCheck },
};

const dateTime = (d) => new Date(d).toLocaleString('en-AE', { dateStyle: 'medium', timeStyle: 'short' });

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const { data: order, loading, error, setData } = useAsync(() => adminApi.order(id), [id]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (loading) return <Skeleton height={500} radius={12} />;
  if (error) return <p className="form-error">{error}</p>;

  const update = async (status) => {
    setBusy(status);
    try {
      const res = await adminApi.updateOrder(order._id, { status, note });
      setData(res.data);
      setNote('');
      toast.success(res.message);
      setConfirmCancel(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  const s = ORDER_STATUS[order.status];
  const pay = PAYMENT_STATUS[order.paymentStatus];
  const a = order.shippingAddress;
  const open = !['delivered', 'cancelled'].includes(order.status);

  return (
    <>
      <Link to="/admin/orders" className="back-link"><ArrowLeft size={16} /> All orders</Link>
      <PageHeader
        title={`Order ${order.orderNumber}`}
        subtitle={`Placed ${dateTime(order.createdAt)}`}
        actions={<Badge variant={s.variant}>{s.label}</Badge>}
      />

      <section className="panel">
        <div className="panel__body"><OrderTimeline order={order} /></div>
      </section>

      <div className="order-admin">
        <div style={{ display: 'grid', gap: 'var(--space-5)' }}>
          <section className="panel">
            <div className="panel__head"><h2>Items ({order.items.reduce((n, i) => n + i.quantity, 0)})</h2></div>
            <div className="panel__body">
              <ul className="order-items">
                {order.items.map((i) => (
                  <li key={`${i.product}-${i.size}-${i.color}`}>
                    <ProductImage src={i.image} alt="" />
                    <div>
                      <Link to={`/admin/products/${i.product}/edit`} className="order-items__name">{i.name}</Link>
                      <small className="text-muted">
                        {[i.size && `Size ${i.size}`, i.color, `${i.quantity} × ${formatPrice(i.unitPrice)}`].filter(Boolean).join(' · ')}
                      </small>
                    </div>
                    <strong>{formatPrice(i.unitPrice * i.quantity)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head"><h2>Status history</h2></div>
            <div className="panel__body">
              <ol className="history">
                {[...order.statusHistory].reverse().map((h, i) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <li key={i}>
                    <Badge variant={ORDER_STATUS[h.status].variant}>{ORDER_STATUS[h.status].label}</Badge>
                    <div>
                      {h.note || '—'}
                      <time dateTime={h.date}>{dateTime(h.date)}</time>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        <div className="order-admin__side">
          {open && (
            <section className="panel">
              <div className="panel__head"><h2>Update status</h2></div>
              <div className="panel__body status-actions">
                <Input label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Courier: Aramex #12345" maxLength={300} />
                {NEXT[order.status].map((next) => {
                  const { label, icon: Icon } = ACTION[next];
                  return (
                    <Button key={next} variant={next === NEXT[order.status][0] ? 'dark' : 'outline'} fullWidth onClick={() => update(next)} loading={busy === next} iconLeft={<Icon size={16} />}>
                      {label}
                    </Button>
                  );
                })}
                <Button variant="ghost" fullWidth onClick={() => setConfirmCancel(true)} iconLeft={<XCircle size={16} />}>
                  Cancel order
                </Button>
              </div>
            </section>
          )}

          <section className="panel">
            <div className="panel__head"><h2>Customer</h2></div>
            <div className="panel__body kv">
              <div><dt>Name</dt><dd>{a.fullName}</dd></div>
              <div><dt>Account</dt><dd>{order.user?.email || '—'}</dd></div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-start' }}>
                <Button size="sm" variant="outline" href={`mailto:${a.email}`} iconLeft={<Mail size={14} />}>Email</Button>
                <Button size="sm" variant="outline" href={`tel:${a.phone.replace(/\s/g, '')}`} iconLeft={<Phone size={14} />}>Call</Button>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head"><h2>Delivery address</h2></div>
            <div className="panel__body" style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.7 }}>
              {a.address}<br />{a.city}, {a.emirate}, UAE<br />{a.phone}<br />{a.email}
              {a.notes && <p className="text-muted" style={{ marginTop: 8 }}>Note: {a.notes}</p>}
            </div>
          </section>

          <OrderSummary title="Payment" totals={{ subtotal: order.subtotal, discount: order.discount, shippingFee: order.shippingFee, total: order.total }}>
            <p className="order-detail__pay">
              {PAYMENT_LABEL[order.paymentMethod]} <Badge variant={pay.variant}>{pay.label}</Badge>
            </p>
          </OrderSummary>
          {order.deliveredAt && <p className="muted">Delivered {formatDate(order.deliveredAt)}</p>}
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this order?"
        message="The items will be returned to stock and the customer will see the order as cancelled. This can't be undone."
        confirmLabel="Cancel order"
        onConfirm={() => update('cancelled')}
        onClose={() => setConfirmCancel(false)}
        loading={busy === 'cancelled'}
      />
    </>
  );
}
