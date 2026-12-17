import { Link } from 'react-router-dom';
import {
  Wallet, ShoppingCart, Clock, CheckCircle2, Package, FolderTree, Users, Mail, Plus, AlertTriangle,
} from 'lucide-react';
import { Badge, Button, Skeleton } from '../../components/ui';
import { ProductImage } from '../../components/product';
import { PageHeader, StatCard } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import { adminApi } from '../../services';
import { formatDate, formatPrice } from '../../utils/format';
import { ORDER_STATUS } from '../../utils/orders';

const compact = new Intl.NumberFormat('en-AE', { notation: 'compact', maximumFractionDigits: 1 });

function SalesChart({ days }) {
  const max = Math.max(...days.map((d) => d.total), 1);
  const today = days[days.length - 1]?.date;
  return (
    <div className="chart" role="img" aria-label={`Sales for the last 7 days: ${days.map((d) => `${d.date} AED ${d.total}`).join(', ')}`}>
      {days.map((d) => (
        <div key={d.date} className={`chart__col ${d.date === today ? 'is-today' : ''}`} title={`${d.orders} orders · ${formatPrice(d.total)}`}>
          <span className="chart__value">{d.total ? compact.format(d.total) : '0'}</span>
          <span className="chart__track">
            <span className="chart__bar" style={{ height: `${Math.max(2, (d.total / max) * 160)}px` }} />
          </span>
          <span className="chart__label">
            {new Date(`${d.date}T12:00:00`).toLocaleDateString('en-AE', { weekday: 'short' })}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data, loading, error } = useAsync(() => adminApi.dashboard(), []);

  if (error) return <p className="form-error">{error}</p>;

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Your store at a glance"
        actions={<Button to="/admin/products/new" iconLeft={<Plus size={16} />}>Add product</Button>}
      />

      {loading ? (
        <Skeleton height={260} radius={12} />
      ) : (
        <>
          <div className="stats">
            <StatCard tone="dark" label="Total sales" value={formatPrice(data.totalSales)} icon={Wallet} hint="All orders except cancelled" />
            <StatCard label="Total orders" value={data.totalOrders} icon={ShoppingCart} hint={`${data.cancelledOrders} cancelled`} />
            <StatCard label="Pending orders" value={data.pendingOrders} icon={Clock} hint={`${data.processingOrders} processing or shipped`} />
            <StatCard label="Completed orders" value={data.completedOrders} icon={CheckCircle2} hint="Delivered" />
            <StatCard label="Total products" value={data.totalProducts} icon={Package} />
            <StatCard label="Total categories" value={data.totalCategories} icon={FolderTree} />
            <StatCard label="Total customers" value={data.totalCustomers} icon={Users} />
            <StatCard label="New messages" value={data.newMessages} icon={Mail} hint={<Link to="/admin/messages" className="link">Read messages</Link>} />
          </div>

          <div className="dash-grid">
            <div style={{ display: 'grid', gap: 'var(--space-5)' }}>
              <section className="panel">
                <div className="panel__head">
                  <h2>Sales, last 7 days</h2>
                  <span className="muted">{formatPrice(data.salesLast7Days.reduce((s, d) => s + d.total, 0))}</span>
                </div>
                <div className="panel__body">
                  <SalesChart days={data.salesLast7Days} />
                </div>
              </section>

              <section className="panel">
                <div className="panel__head">
                  <h2>Recent orders</h2>
                  <Link to="/admin/orders">View all</Link>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th className="num">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentOrders.map((o) => (
                        <tr key={o._id}>
                          <td><Link className="row-link" to={`/admin/orders/${o._id}`}>{o.orderNumber}</Link></td>
                          <td>{o.user?.name || o.shippingAddress.fullName}</td>
                          <td className="muted">{formatDate(o.createdAt)}</td>
                          <td><Badge variant={ORDER_STATUS[o.status].variant}>{ORDER_STATUS[o.status].label}</Badge></td>
                          <td className="num">{formatPrice(o.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!data.recentOrders.length && <p className="table-empty">No orders yet.</p>}
                </div>
              </section>
            </div>

            <div style={{ display: 'grid', gap: 'var(--space-5)' }}>
              <section className="panel">
                <div className="panel__head">
                  <h2>Best-selling products</h2>
                  <Link to="/admin/products">All products</Link>
                </div>
                <ul className="mini-list">
                  {data.bestSellers.map((p) => (
                    <li key={p._id}>
                      <ProductImage src={p.images?.[0]} alt="" />
                      <div>
                        <strong>{p.name}</strong>
                        <small>{p.soldCount} sold · {formatPrice(p.finalPrice)}</small>
                      </div>
                      <Link to={`/admin/products/${p._id}/edit`} className="link">Edit</Link>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="panel">
                <div className="panel__head">
                  <h2><AlertTriangle size={16} style={{ verticalAlign: -2, color: 'var(--color-warning)' }} /> Low stock</h2>
                </div>
                {data.lowStock.length ? (
                  <ul className="mini-list">
                    {data.lowStock.map((p) => (
                      <li key={p._id}>
                        <ProductImage src={p.images?.[0]} alt="" />
                        <div>
                          <strong>{p.name}</strong>
                          <small>{p.subcategoryName || p.categoryName}</small>
                        </div>
                        <Badge variant={p.stock === 0 ? 'danger' : 'warning'}>{p.stock === 0 ? 'Out' : `${p.stock} left`}</Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="table-empty">All products are well stocked.</p>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </>
  );
}
