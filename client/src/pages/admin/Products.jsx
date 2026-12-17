import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, ExternalLink } from 'lucide-react';
import { Badge, Button, Input, Pagination, Select, Skeleton } from '../../components/ui';
import { ProductImage } from '../../components/product';
import { ConfirmDialog, PageHeader, Toggle } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import useDebounce from '../../hooks/useDebounce';
import { adminApi, catalogApi, productApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/format';

/** Category filter options: "Dress", "— Shirts", "Perfumes"… */
export function categoryFilterOptions(tree = []) {
  return tree.flatMap((main) => [
    { value: `category:${main.slug}`, label: main.name },
    ...main.subcategories.map((s) => ({ value: `subcategory:${s.slug}`, label: `— ${s.name}` })),
  ]);
}

export default function Products() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const term = useDebounce(search, 350);
  const tree = useAsync(() => catalogApi.categories({ all: 'true' }), []);

  const [catKey, catValue] = cat ? cat.split(':') : [];
  const params = { search: term, status, page, limit: 15, sort: 'newest', ...(catKey ? { [catKey]: catValue } : {}) };
  const { data, loading, reload, setData } = useAsync(() => adminApi.products(params), [JSON.stringify(params)]);

  const patch = async (product, changes, message) => {
    // Show the change straight away, then save it
    setData({ ...data, data: data.data.map((p) => (p._id === product._id ? { ...p, ...changes } : p)) });
    try {
      await productApi.update(product._id, changes);
      toast.success(message);
    } catch (err) {
      toast.error(err.message);
      reload();
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await productApi.remove(toDelete._id);
      toast.success(`"${toDelete.name}" deleted`);
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={data ? `${data.pagination.total} products` : 'Manage your catalogue'}
        actions={<Button to="/admin/products/new" iconLeft={<Plus size={16} />}>Add product</Button>}
      />

      <section className="panel">
        <div className="toolbar">
          <Input className="field--grow" label="Search" icon={<Search size={16} />} placeholder="Product name, colour…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <Select label="Category" value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }} options={categoryFilterOptions(tree.data || [])} placeholder="All categories" />
          <Select
            label="Status"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            options={[{ value: 'all', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Hidden' }]}
          />
        </div>

        {loading && !data ? (
          <div className="panel__body"><Skeleton height={300} /></div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="num">Price</th>
                  <th className="num">Stock</th>
                  <th className="num">Sold</th>
                  <th>Featured</th>
                  <th>New</th>
                  <th>Visible</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="prod-cell">
                        <ProductImage src={p.images?.[0]} alt="" />
                        <div>
                          <Link to={`/admin/products/${p._id}/edit`} className="row-link">{p.name}</Link>
                          <span className="muted">{[p.categoryName, p.subcategoryName].filter(Boolean).join(' › ')}</span>
                        </div>
                      </div>
                    </td>
                    <td className="num">
                      {formatPrice(p.finalPrice)}
                      {p.discountPrice && <div className="muted"><s>{formatPrice(p.price)}</s></div>}
                    </td>
                    <td className="num">
                      {p.stock === 0 ? <Badge variant="danger">Out</Badge> : p.stock <= 5 ? <Badge variant="warning">{p.stock}</Badge> : p.stock}
                    </td>
                    <td className="num">{p.soldCount}</td>
                    <td><Toggle checked={p.isFeatured} onChange={(v) => patch(p, { isFeatured: v }, v ? 'Marked as featured' : 'Removed from featured')} /></td>
                    <td><Toggle checked={p.isNewArrival} onChange={(v) => patch(p, { isNewArrival: v }, v ? 'Marked as new arrival' : 'Removed from new arrivals')} /></td>
                    <td><Toggle checked={p.isActive} onChange={(v) => patch(p, { isActive: v }, v ? 'Product is now visible in the store' : 'Product hidden from the store')} /></td>
                    <td>
                      <div className="row-actions">
                        <Button variant="ghost" size="sm" href={`/product/${p._id}`} aria-label="View in store" iconLeft={<ExternalLink size={15} />} />
                        <Button variant="ghost" size="sm" to={`/admin/products/${p._id}/edit`} aria-label={`Edit ${p.name}`} iconLeft={<Pencil size={15} />} />
                        <Button variant="ghost" size="sm" onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`} iconLeft={<Trash2 size={15} />} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data?.data.length === 0 && <p className="table-empty">No products match these filters.</p>}
          </div>
        )}
        <Pagination page={page} pages={data?.pagination.pages} onPageChange={setPage} />
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete product?"
        message={`"${toDelete?.name}" and its reviews will be permanently deleted. To just hide it from the store, switch off "Visible" instead.`}
        onConfirm={remove}
        onClose={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  );
}
