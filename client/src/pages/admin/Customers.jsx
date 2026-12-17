import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import { Badge, Button, Input, Modal, Pagination, Skeleton } from '../../components/ui';
import { PageHeader, Toggle } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import useDebounce from '../../hooks/useDebounce';
import { adminApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/format';
import { ORDER_STATUS } from '../../utils/orders';

function CustomerModal({ id, onClose }) {
  const { data: c, loading } = useAsync(() => (id ? adminApi.customer(id) : Promise.resolve(null)), [id]);
  return (
    <Modal open={Boolean(id)} onClose={onClose} title={c?.name || 'Customer'} size="lg">
      {loading || !c ? (
        <Skeleton height={200} />
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          <dl className="kv">
            <div><dt>Email</dt><dd>{c.email}</dd></div>
            <div><dt>Phone</dt><dd>{c.phone || '—'}</dd></div>
            <div><dt>Joined</dt><dd>{formatDate(c.createdAt)}</dd></div>
            <div><dt>Last login</dt><dd>{c.lastLoginAt ? formatDate(c.lastLoginAt) : '—'}</dd></div>
            <div><dt>Saved address</dt><dd>{c.savedAddress ? `${c.savedAddress.address}, ${c.savedAddress.city}, ${c.savedAddress.emirate}` : '—'}</dd></div>
            <div><dt>Wishlist</dt><dd>{c.wishlistCount} items</dd></div>
            <div><dt>Account</dt><dd>{c.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Deactivated</Badge>}</dd></div>
          </dl>
          <div>
            <h3 style={{ fontSize: 'var(--fs-md)', marginBottom: 8 }}>Order history ({c.orders.length})</h3>
            {c.orders.length ? (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Order</th><th>Date</th><th>Status</th><th className="num">Total</th></tr></thead>
                  <tbody>
                    {c.orders.map((o) => (
                      <tr key={o._id}>
                        <td><Link className="row-link" to={`/admin/orders/${o._id}`} onClick={onClose}>{o.orderNumber}</Link></td>
                        <td className="muted">{formatDate(o.createdAt)}</td>
                        <td><Badge variant={ORDER_STATUS[o.status].variant}>{ORDER_STATUS[o.status].label}</Badge></td>
                        <td className="num">{formatPrice(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted">No orders yet.</p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Customers() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const term = useDebounce(search, 350);
  const { data, loading, setData } = useAsync(() => adminApi.customers({ search: term, page, limit: 15 }), [term, page]);

  const setActive = async (c, isActive) => {
    setData({ ...data, data: data.data.map((x) => (x._id === c._id ? { ...x, isActive } : x)) });
    try {
      const res = await adminApi.updateCustomer(c._id, { isActive });
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Customers" subtitle={data ? `${data.pagination.total} registered customers` : ''} />
      <section className="panel">
        <div className="toolbar">
          <Input className="field--grow" label="Search" icon={<Search size={16} />} placeholder="Name, email or phone" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        {loading && !data ? (
          <div className="panel__body"><Skeleton height={300} /></div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th className="num">Orders</th>
                  <th className="num">Spent</th>
                  <th>Active</th>
                  <th className="num">Details</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <strong>{c.name}</strong>
                      <div className="muted">{c.email}</div>
                    </td>
                    <td className="muted">{c.phone || '—'}</td>
                    <td className="muted">{formatDate(c.createdAt)}</td>
                    <td className="num">{c.orders}</td>
                    <td className="num">{formatPrice(c.spent)}</td>
                    <td><Toggle checked={c.isActive} onChange={(v) => setActive(c, v)} /></td>
                    <td className="num">
                      <Button size="sm" variant="outline" onClick={() => setViewing(c._id)} iconLeft={<Eye size={14} />}>View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data?.data.length === 0 && <p className="table-empty">No customers found.</p>}
          </div>
        )}
        <Pagination page={page} pages={data?.pagination.pages} onPageChange={setPage} />
      </section>
      <p className="muted">Deactivated customers can't log in or place orders. Their order history is kept.</p>
      <CustomerModal id={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
