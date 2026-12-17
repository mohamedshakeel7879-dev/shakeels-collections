import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { Badge, Button, EmptyState, Pagination, Skeleton } from '../../components/ui';
import { ProductImage } from '../../components/product';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { orderApi } from '../../services';
import { formatDate, formatPrice } from '../../utils/format';
import { ORDER_STATUS } from '../../utils/orders';
import './Orders.css';

export default function Orders() {
  useDocumentTitle('My Orders');
  const [page, setPage] = useState(1);
  const { data, loading, error } = useAsync(() => orderApi.mine({ page, limit: 8 }), [page]);

  if (loading) return <Skeleton height={300} radius={12} />;
  if (error) return <p className="form-error">{error}</p>;
  if (!data.data.length) {
    return (
      <EmptyState
        icon={<Package />}
        title="No orders yet"
        message="When you place an order, you'll be able to track it here."
        action={<Button to="/shop" variant="dark">Start shopping</Button>}
      />
    );
  }

  return (
    <>
      <h2>My Orders</h2>
      <ul className="order-list">
        {data.data.map((o) => {
          const s = ORDER_STATUS[o.status];
          return (
            <li key={o._id}>
              <Link to={`/account/orders/${o._id}`} className="order-row">
                <div className="order-row__thumbs">
                  {o.items.slice(0, 3).map((i) => (
                    <ProductImage key={`${i.product}-${i.size}-${i.color}`} src={i.image} alt="" />
                  ))}
                </div>
                <div className="order-row__info">
                  <strong>{o.orderNumber}</strong>
                  <span className="text-muted">
                    {formatDate(o.createdAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} item(s)
                  </span>
                </div>
                <Badge variant={s.variant}>{s.label}</Badge>
                <strong className="order-row__total">{formatPrice(o.total)}</strong>
                <ChevronRight size={18} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
      <Pagination page={page} pages={data.pagination.pages} onPageChange={setPage} />
    </>
  );
}
