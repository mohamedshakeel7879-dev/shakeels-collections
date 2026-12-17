import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Badge, Button, Input, Modal, Skeleton } from '../../components/ui';
import { ConfirmDialog, ImageUploader, PageHeader, Toggle } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import { adminApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { assetUrl } from '../../utils/asset';

const EMPTY = { title: '', subtitle: '', offerText: '', image: '', ctaText: 'Shop Now', ctaLink: '/shop', order: 0, isActive: true };

/** Homepage hero banners: image, offer text, title, subtitle and button. */
export default function Banners() {
  const toast = useToast();
  const { data, loading, reload } = useAsync(() => adminApi.banners(), []);
  const [form, setForm] = useState(null); // null = closed
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const open = (banner) => {
    setError('');
    setForm(banner ? { ...EMPTY, ...banner } : EMPTY);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async () => {
    if (form.title.trim().length < 2) return setError('Please enter a title');
    if (!form.image) return setError('Please add a banner image');
    setSaving(true);
    try {
      const body = { ...form, order: Number(form.order) || 0 };
      delete body._id;
      if (form._id) await adminApi.updateBanner(form._id, body);
      else await adminApi.createBanner(body);
      toast.success(form._id ? 'Banner updated' : 'Banner added to the homepage');
      setForm(null);
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  const toggle = async (b, isActive) => {
    try {
      await adminApi.updateBanner(b._id, { isActive });
      toast.success(isActive ? 'Banner is live on the homepage' : 'Banner hidden');
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await adminApi.deleteBanner(toDelete._id);
      toast.success('Banner deleted');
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
        title="Homepage banners"
        subtitle="Active banners rotate in the homepage hero, in the order shown."
        actions={<Button onClick={() => open(null)} iconLeft={<Plus size={16} />}>Add banner</Button>}
      />
      {loading ? (
        <Skeleton height={260} radius={12} />
      ) : (
        <div className="banner-grid">
          {data.map((b) => (
            <article key={b._id} className="panel banner-card">
              <div className="banner-card__img">
                {b.image && <img src={assetUrl(b.image)} alt="" loading="lazy" />}
                <span>{b.title}</span>
              </div>
              <div className="banner-card__body">
                <div className="banner-card__foot">
                  {b.offerText ? <Badge variant="gold">{b.offerText}</Badge> : <span />}
                  <span className="muted">Order {b.order}</span>
                </div>
                <p className="text-muted" style={{ fontSize: 'var(--fs-sm)' }}>{b.subtitle}</p>
                <p style={{ fontSize: 'var(--fs-xs)' }}>
                  Button: <strong>{b.ctaText}</strong> → {b.ctaLink}
                </p>
                <div className="banner-card__foot">
                  <Toggle checked={b.isActive} onChange={(v) => toggle(b, v)} label={b.isActive ? 'Active' : 'Hidden'} />
                  <div className="row-actions">
                    <Button variant="ghost" size="sm" onClick={() => open(b)} aria-label="Edit banner" iconLeft={<Pencil size={15} />} />
                    <Button variant="ghost" size="sm" onClick={() => setToDelete(b)} aria-label="Delete banner" iconLeft={<Trash2 size={15} />} />
                  </div>
                </div>
              </div>
            </article>
          ))}
          {!data.length && <p className="table-empty">No banners yet. The homepage shows a default banner until you add one.</p>}
        </div>
      )}

      <Modal
        open={form !== null}
        onClose={() => setForm(null)}
        title={form?._id ? 'Edit banner' : 'Add banner'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setForm(null)}>Cancel</Button>
            <Button variant="dark" onClick={save} loading={saving}>Save banner</Button>
          </>
        }
      >
        {form && (
          <div style={{ display: 'grid', gap: 16 }}>
            {error && <p className="form-error">{error}</p>}
            <ImageUploader label="Banner image (wide, e.g. 1600 × 800)" max={1} folder="banners" value={form.image ? [form.image] : []} onChange={(imgs) => setForm({ ...form, image: imgs[0] || '' })} />
            <div className="form-grid">
              <Input label="Title" value={form.title} onChange={set('title')} required className="span-2" placeholder="Upgrade Your Style with Shakeel'S Collections." />
              <Input label="Subtitle" value={form.subtitle} onChange={set('subtitle')} className="span-2" />
              <Input label="Offer text" value={form.offerText} onChange={set('offerText')} placeholder="Winter Sale · Up to 30% off" />
              <Input label="Order" type="number" value={form.order} onChange={set('order')} hint="Lower numbers show first" />
              <Input label="Button text" value={form.ctaText} onChange={set('ctaText')} />
              <Input label="Button link" value={form.ctaLink} onChange={set('ctaLink')} hint="e.g. /shop?category=perfumes" />
            </div>
            <Toggle checked={form.isActive} onChange={(v) => setForm({ ...form, isActive: v })} label="Show on homepage" />
          </div>
        )}
      </Modal>

      <ConfirmDialog open={Boolean(toDelete)} title="Delete banner?" message={`"${toDelete?.title}" will be removed from the homepage permanently.`} onConfirm={remove} onClose={() => setToDelete(null)} loading={deleting} />
    </>
  );
}
