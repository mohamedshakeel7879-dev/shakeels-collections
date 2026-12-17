import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Badge, Input, Pagination, Skeleton } from '../../components/ui';
import { PageHeader } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import useDebounce from '../../hooks/useDebounce';
import { adminApi } from '../../services';
import { formatDate, formatPrice } from '../../utils/format';
import { ORDER_STATUS, PAYMENT_LABEL } from '../../utils/orders';

const TABS = ['', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function Orders() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const term = useDebounce(search, 350);
  const params = { status, search: term, page, limit: 15 };
  const { data, loading } = useAsync(() => adminApi.orders(params), [JSON.stringify(params)]);

  return (
    <>
      <PageHeader title="Orders" subtitle={data ? `${data.pagination.total} orders` : 'All customer orders'} />
      <section className="panel">
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t || 'all'} type="button" role="tab" aria-selected={status === t} className={status === t ? 'is-active' : ''} onClick={() => { setStatus(t); setPage(1); }}>
              {t ? ORDER_STATUS[t].label : 'All'}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <Input className="field--grow" label="Search" icon={<Search size={16} />} placeholder="Order number, customer name, phone or email" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        {loading && !data ? (
          <div className="panel__body"><Skeleton height={300} /></div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Deliver to</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <Link className="row-link" to={`/admin/orders/${o._id}`}>{o.orderNumber}</Link>
                      <div className="muted">{o.items.reduce((n, i) => n + i.quantity, 0)} item(s)</div>
                    </td>
                    <td>
                      {o.shippingAddress.fullName}
                      <div className="muted">{o.shippingAddress.phone}</div>
                    </td>
                    <td className="muted">{formatDate(o.createdAt)}</td>
                    <td>{o.shippingAddress.emirate}</td>
                    <td className="muted">{PAYMENT_LABEL[o.paymentMethod]}</td>
                    <td><Badge variant={ORDER_STATUS[o.status].variant}>{ORDER_STATUS[o.status].label}</Badge></td>
                    <td className="num"><strong>{formatPrice(o.total)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data?.data.length === 0 && <p className="table-empty">No orders found.</p>}
          </div>
        )}
        <Pagination page={page} pages={data?.pagination.pages} onPageChange={setPage} />
      </section>
    </>
  );
}
