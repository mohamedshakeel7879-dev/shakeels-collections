import { useState } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { Button, Pagination, Skeleton } from '../../components/ui';
import { ConfirmDialog, PageHeader } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import { adminApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';

/** Newsletter subscribers from the homepage sign-up form. */
export default function Subscribers() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const { data, loading, reload } = useAsync(() => adminApi.subscribers({ page, limit: 50 }), [page]);

  const copyAll = async () => {
    try {
      const all = await adminApi.subscribers({ limit: 200 });
      await navigator.clipboard.writeText(all.data.map((s) => s.email).join(', '));
      toast.success(`${all.data.length} email addresses copied`);
    } catch {
      toast.error('Could not copy. Please select the emails manually.');
    }
  };

  const remove = async () => {
    try {
      await adminApi.deleteSubscriber(toDelete._id);
      toast.success('Subscriber removed');
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Newsletter subscribers"
        subtitle={data ? `${data.pagination.total} subscribers` : ''}
        actions={<Button variant="outline" onClick={copyAll} iconLeft={<Copy size={16} />}>Copy all emails</Button>}
      />
      <section className="panel">
        {loading && !data ? (
          <div className="panel__body"><Skeleton height={200} /></div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>Email</th><th>Subscribed</th><th className="num">Remove</th></tr></thead>
              <tbody>
                {data?.data.map((s) => (
                  <tr key={s._id}>
                    <td><a className="row-link" href={`mailto:${s.email}`}>{s.email}</a></td>
                    <td className="muted">{formatDate(s.createdAt)}</td>
                    <td className="num">
                      <Button variant="ghost" size="sm" onClick={() => setToDelete(s)} aria-label={`Remove ${s.email}`} iconLeft={<Trash2 size={15} />} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data?.data.length === 0 && <p className="table-empty">No subscribers yet.</p>}
          </div>
        )}
        <Pagination page={page} pages={data?.pagination.pages} onPageChange={setPage} />
      </section>
      <ConfirmDialog open={Boolean(toDelete)} title="Remove subscriber?" message={`${toDelete?.email} will no longer be on your list.`} confirmLabel="Remove" onConfirm={remove} onClose={() => setToDelete(null)} />
    </>
  );
}
