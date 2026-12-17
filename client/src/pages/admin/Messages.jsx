import { useState } from 'react';
import { Mail, Phone, Trash2, CheckCheck, Reply } from 'lucide-react';
import { Badge, Button, Pagination, Skeleton } from '../../components/ui';
import { ConfirmDialog, PageHeader } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import { adminApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';

const STATUS = {
  new: { label: 'New', variant: 'gold' },
  read: { label: 'Read', variant: 'info' },
  resolved: { label: 'Resolved', variant: 'success' },
};

/** Contact-form inquiries. Opening a new message marks it as read. */
export default function Messages() {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const { data, loading, reload, setData } = useAsync(() => adminApi.messages({ status, page }), [status, page]);

  const setMsgStatus = async (m, next, quiet = false) => {
    setData({ ...data, data: data.data.map((x) => (x._id === m._id ? { ...x, status: next } : x)) });
    try {
      await adminApi.updateMessage(m._id, next);
      if (!quiet) toast.success(`Marked as ${STATUS[next].label.toLowerCase()}`);
    } catch (err) {
      toast.error(err.message);
      reload();
    }
  };

  const toggleOpen = (m) => {
    setOpenId(openId === m._id ? null : m._id);
    if (m.status === 'new') setMsgStatus(m, 'read', true);
  };

  const remove = async () => {
    try {
      await adminApi.deleteMessage(toDelete._id);
      toast.success('Message deleted');
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Customer messages" subtitle="Inquiries sent from the Contact Us page" />
      <section className="panel">
        <div className="tabs" role="tablist">
          {['', 'new', 'read', 'resolved'].map((t) => (
            <button key={t || 'all'} type="button" role="tab" aria-selected={status === t} className={status === t ? 'is-active' : ''} onClick={() => { setStatus(t); setPage(1); }}>
              {t ? STATUS[t].label : 'All'}
            </button>
          ))}
        </div>
        {loading && !data ? (
          <div className="panel__body"><Skeleton height={240} /></div>
        ) : (
          <ul className="message-list">
            {data?.data.map((m) => (
              <li key={m._id} className={`message ${m.status === 'new' ? 'is-new' : ''}`}>
                <button type="button" className="message__summary" onClick={() => toggleOpen(m)} aria-expanded={openId === m._id}>
                  <span className="message__dot" aria-hidden="true" />
                  <span>
                    <strong>{m.subject}</strong>
                    <small>{m.name} · {m.message}</small>
                  </span>
                  <Badge variant={STATUS[m.status].variant}>{STATUS[m.status].label}</Badge>
                  <span className="muted">{formatDate(m.createdAt)}</span>
                </button>
                {openId === m._id && (
                  <div className="message__body">
                    <div className="message__meta">
                      <span><strong>{m.name}</strong></span>
                      <a href={`mailto:${m.email}`} className="link"><Mail size={14} /> {m.email}</a>
                      {m.phone && <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="link"><Phone size={14} /> {m.phone}</a>}
                    </div>
                    <p>{m.message}</p>
                    <div className="message__actions">
                      <Button size="sm" variant="dark" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} iconLeft={<Reply size={14} />}>Reply by email</Button>
                      {m.status !== 'resolved' && (
                        <Button size="sm" variant="outline" onClick={() => setMsgStatus(m, 'resolved')} iconLeft={<CheckCheck size={14} />}>Mark resolved</Button>
                      )}
                      {m.status !== 'new' && (
                        <Button size="sm" variant="ghost" onClick={() => setMsgStatus(m, 'new')}>Mark as new</Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => setToDelete(m)} iconLeft={<Trash2 size={14} />}>Delete</Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
            {data?.data.length === 0 && <p className="table-empty">No messages here.</p>}
          </ul>
        )}
        <Pagination page={page} pages={data?.pagination.pages} onPageChange={setPage} />
      </section>
      <ConfirmDialog open={Boolean(toDelete)} title="Delete message?" message={`The message from ${toDelete?.name} will be permanently deleted.`} onConfirm={remove} onClose={() => setToDelete(null)} />
    </>
  );
}
