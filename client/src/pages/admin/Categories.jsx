import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Badge, Button, Checkbox, Input, Modal, Select, Skeleton, TextArea } from '../../components/ui';
import { ConfirmDialog, ImageUploader, PageHeader, Toggle } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import { catalogApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { assetUrl } from '../../utils/asset';

const EMPTY = { name: '', parent: '', holdsProducts: true, description: '', image: '', order: 0, isActive: true };

function CategoryModal({ open, onClose, category, mains, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(category?._id);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Reset the form whenever the dialog opens
  const [openedFor, setOpenedFor] = useState(null);
  if (open && openedFor !== (category?._id || 'new')) {
    setOpenedFor(category?._id || 'new');
    setForm(category ? { ...EMPTY, ...category, parent: category.parent || '' } : EMPTY);
    setError('');
  }
  if (!open && openedFor) setOpenedFor(null);

  const save = async () => {
    if (form.name.trim().length < 2) return setError('Please enter a category name');
    setSaving(true);
    setError('');
    try {
      const body = { name: form.name, description: form.description, image: form.image, order: Number(form.order) || 0, isActive: form.isActive };
      if (isEdit) await catalogApi.updateCategory(category._id, body);
      else await catalogApi.createCategory({ ...body, parent: form.parent || undefined, holdsProducts: form.parent ? true : form.holdsProducts });
      toast.success(isEdit ? 'Category updated' : 'Category created');
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  const parentOptions = mains.filter((m) => !m.collectionName).map((m) => ({ value: m._id, label: m.name }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${category.name}` : 'Add category'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="dark" onClick={save} loading={saving}>{isEdit ? 'Save' : 'Create'}</Button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 16 }}>
        {error && <p className="form-error">{error}</p>}
        <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        {!isEdit && (
          <>
            <Select
              label="Type"
              value={form.parent}
              onChange={(e) => setForm({ ...form, parent: e.target.value })}
              options={[{ value: '', label: 'Main category (top menu)' }, ...parentOptions.map((p) => ({ value: p.value, label: `Subcategory of ${p.label}` }))]}
            />
            {!form.parent && (
              <Checkbox
                label="Products are added directly to this category (no subcategories)"
                checked={form.holdsProducts}
                onChange={(e) => setForm({ ...form, holdsProducts: e.target.checked })}
              />
            )}
          </>
        )}
        <TextArea label="Short description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={500} />
        <ImageUploader label="Category image" max={1} folder="categories" value={form.image ? [form.image] : []} onChange={(imgs) => setForm({ ...form, image: imgs[0] || '' })} />
        <div style={{ display: 'flex', gap: 24, alignItems: 'end' }}>
          <Input label="Menu order" type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} style={{ maxWidth: 120 }} />
          <Toggle checked={form.isActive} onChange={(v) => setForm({ ...form, isActive: v })} label="Visible in store" />
        </div>
      </div>
    </Modal>
  );
}

export default function Categories() {
  const toast = useToast();
  const { data: tree, loading, reload } = useAsync(() => catalogApi.categories({ all: 'true' }), []);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, category = edit
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toggle = async (c, isActive) => {
    try {
      await catalogApi.updateCategory(c._id, { isActive });
      toast.success(isActive ? `${c.name} is visible` : `${c.name} is hidden from the store`);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await catalogApi.deleteCategory(toDelete._id);
      toast.success('Category deleted');
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const row = (c, sub = false) => (
    <div key={c._id} className={`cat-row ${sub ? 'cat-row--sub' : ''}`}>
      {c.image ? <img src={assetUrl(c.image)} alt="" /> : <span className="cat-row__noimg" />}
      <div>
        <strong>{c.name}</strong>
        <span className="muted">
          /{c.slug}
          {c.collectionName ? ` · products stored in "${c.collectionName}"` : ' · has subcategories'}
        </span>
      </div>
      <span className="cat-row__toggle">
        {!c.isActive && <Badge variant="muted">Hidden</Badge>}
      </span>
      <span className="cat-row__toggle"><Toggle checked={c.isActive} onChange={(v) => toggle(c, v)} /></span>
      <div className="row-actions">
        <Button variant="ghost" size="sm" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`} iconLeft={<Pencil size={15} />} />
        <Button variant="ghost" size="sm" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`} iconLeft={<Trash2 size={15} />} />
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="Main categories appear in the menu; products live in subcategories (or directly in main categories without subcategories)."
        actions={<Button onClick={() => setEditing({})} iconLeft={<Plus size={16} />}>Add category</Button>}
      />
      <section className="panel">
        {loading ? (
          <div className="panel__body"><Skeleton height={300} /></div>
        ) : (
          <div className="cat-tree">
            {tree.map((main) => (
              <div key={main._id}>
                {row(main)}
                {main.subcategories.map((s) => row(s, true))}
              </div>
            ))}
          </div>
        )}
      </section>

      <CategoryModal open={editing !== null} category={editing?._id ? editing : null} mains={tree || []} onClose={() => setEditing(null)} onSaved={reload} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name}?`}
        message="Categories can only be deleted when they have no subcategories and no products. To hide it instead, switch it off."
        onConfirm={remove}
        onClose={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  );
}
