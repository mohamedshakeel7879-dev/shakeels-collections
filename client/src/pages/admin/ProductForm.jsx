import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { Button, Input, Select, Skeleton, TextArea } from '../../components/ui';
import { ImageUploader, PageHeader, Toggle } from '../../components/admin/AdminUI';
import useAsync from '../../hooks/useAsync';
import { adminApi, catalogApi, productApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { discountPercent } from '../../utils/format';

const EMPTY = {
  name: '', productType: '', description: '', price: '', discountPrice: '', stock: '',
  sizes: '', colors: '', images: [], specifications: [], isActive: true, isFeatured: false, isNewArrival: true,
};

const SIZE_PRESETS = {
  Clothing: 'S, M, L, XL, XXL',
  Trousers: '30, 32, 34, 36, 38',
  Shoes: '40, 41, 42, 43, 44, 45',
  Rings: '8, 9, 10, 11, 12',
};

/** Categories that hold products, as options: "Dress › Shirts". Value = collection name. */
function collectionOptions(tree = []) {
  return tree.flatMap((main) =>
    main.collectionName
      ? [{ value: main.collectionName, label: main.name }]
      : main.subcategories.filter((s) => s.collectionName).map((s) => ({ value: s.collectionName, label: `${main.name} › ${s.name}` }))
  );
}

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Product name is required';
  if (!f.productType) e.productType = 'Choose a category';
  if (f.price === '' || Number(f.price) < 0) e.price = 'Enter a price';
  if (f.discountPrice !== '' && Number(f.discountPrice) >= Number(f.price)) e.discountPrice = 'Must be lower than the price';
  if (f.stock === '' || Number(f.stock) < 0 || !Number.isInteger(Number(f.stock))) e.stock = 'Enter a whole number, 0 or more';
  return e;
}

/** Add or edit a product. All changes appear in the store as soon as they're saved. */
export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const tree = useAsync(() => catalogApi.categories({ all: 'true' }), []);
  const existing = useAsync(() => (isEdit ? adminApi.product(id) : Promise.resolve(null)), [id]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const p = existing.data;
    if (!p) return;
    setForm({
      name: p.name,
      productType: p.productType,
      description: p.description || '',
      price: String(p.price),
      discountPrice: p.discountPrice ? String(p.discountPrice) : '',
      stock: String(p.stock),
      sizes: (p.sizes || []).join(', '),
      colors: (p.colors || []).join(', '),
      images: p.images || [],
      specifications: p.specifications || [],
      isActive: p.isActive,
      isFeatured: p.isFeatured,
      isNewArrival: p.isNewArrival,
    });
  }, [existing.data]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const setSpec = (i, key, value) =>
    setForm((f) => ({ ...f, specifications: f.specifications.map((s, j) => (j === i ? { ...s, [key]: value } : s)) }));

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error('Please fix the highlighted fields');
      return;
    }
    setSaving(true);
    const body = {
      ...form,
      price: Number(form.price),
      discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
      stock: Number(form.stock),
      specifications: form.specifications.filter((s) => s.label?.trim() && s.value?.trim()),
    };
    try {
      if (isEdit) await productApi.update(id, body);
      else await productApi.create(body);
      toast.success(isEdit ? 'Product saved' : 'Product created and live in the store');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message);
      if (err.errors) setErrors(Object.fromEntries(err.errors.map((x) => [x.field, x.message])));
    } finally {
      setSaving(false);
    }
  };

  if (existing.loading || tree.loading) return <Skeleton height={500} radius={12} />;
  if (existing.error) return <p className="form-error">{existing.error}</p>;
  const pct = discountPercent(Number(form.price), Number(form.discountPrice));

  return (
    <form onSubmit={submit} noValidate>
      <Link to="/admin/products" className="back-link" style={{ marginBottom: 12 }}>
        <ArrowLeft size={16} /> Back to products
      </Link>
      <PageHeader title={isEdit ? 'Edit product' : 'Add a new product'} subtitle={isEdit ? form.name : 'It appears in the store as soon as you save it'} />

      <div className="admin-form" style={{ marginTop: 'var(--space-5)' }}>
        <div className="admin-form__main">
          <section className="panel">
            <div className="panel__head"><h2>Basic information</h2></div>
            <div className="panel__body">
              <Input label="Product name" value={form.name} onChange={set('name')} error={errors.name} required placeholder="e.g. Signature Oxford Shirt" />
              <Select label="Category" value={form.productType} onChange={set('productType')} error={errors.productType} options={collectionOptions(tree.data)} placeholder="Choose a category" required />
              <TextArea label="Description" rows={6} value={form.description} onChange={set('description')} placeholder="Material, fit, what makes it special…" maxLength={5000} />
            </div>
          </section>

          <section className="panel">
            <div className="panel__head"><h2>Images</h2></div>
            <div className="panel__body">
              <ImageUploader value={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} />
            </div>
          </section>

          <section className="panel">
            <div className="panel__head"><h2>Sizes &amp; colours</h2></div>
            <div className="panel__body">
              <Input label="Available sizes" value={form.sizes} onChange={set('sizes')} hint="Separate with commas. Leave empty for products without sizes (perfumes, watches)." placeholder="S, M, L, XL" />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: -8 }}>
                {Object.entries(SIZE_PRESETS).map(([name, value]) => (
                  <Button key={name} size="sm" variant="ghost" onClick={() => setForm((f) => ({ ...f, sizes: value }))}>{name}</Button>
                ))}
              </div>
              <Input label="Available colours" value={form.colors} onChange={set('colors')} hint="Separate with commas, e.g. Black, Navy, White" />
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Specifications</h2>
              <Button size="sm" variant="outline" iconLeft={<Plus size={14} />} onClick={() => setForm((f) => ({ ...f, specifications: [...f.specifications, { label: '', value: '' }] }))}>
                Add row
              </Button>
            </div>
            <div className="panel__body">
              {form.specifications.length === 0 && <p className="text-muted">e.g. Material: 100% Cotton · Fit: Slim · Care: Machine wash</p>}
              {form.specifications.map((s, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <div className="spec-row" key={i}>
                  <Input label={i === 0 ? 'Label' : undefined} aria-label="Label" value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} placeholder="Material" />
                  <Input label={i === 0 ? 'Value' : undefined} aria-label="Value" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} placeholder="100% Cotton" />
                  <Button variant="ghost" aria-label="Remove row" iconLeft={<Trash2 size={16} />} onClick={() => setForm((f) => ({ ...f, specifications: f.specifications.filter((_, j) => j !== i) }))} />
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="admin-form__side">
          <section className="panel">
            <div className="panel__head"><h2>Price &amp; stock (AED)</h2></div>
            <div className="panel__body">
              <Input label="Price" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} error={errors.price} required />
              <Input
                label="Discount price"
                type="number"
                min="0"
                step="0.01"
                value={form.discountPrice}
                onChange={set('discountPrice')}
                error={errors.discountPrice}
                hint={pct > 0 ? `Customers see ${pct}% off` : 'Optional. Leave empty for no discount'}
              />
              <Input label="Stock quantity" type="number" min="0" step="1" value={form.stock} onChange={set('stock')} error={errors.stock} required />
            </div>
          </section>

          <section className="panel">
            <div className="panel__head"><h2>Visibility</h2></div>
            <div className="panel__body switch-list">
              <Toggle checked={form.isActive} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} label="Active (visible in store)" />
              <small>Switch off to hide it without deleting.</small>
              <Toggle checked={form.isFeatured} onChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))} label="Featured" />
              <Toggle checked={form.isNewArrival} onChange={(v) => setForm((f) => ({ ...f, isNewArrival: v }))} label="New arrival" />
              <small>Shown in "New Arrivals" on the homepage.</small>
            </div>
          </section>
        </div>
      </div>

      <div className="sticky-actions">
        <Button variant="ghost" to="/admin/products">Cancel</Button>
        <Button type="submit" variant="dark" loading={saving} iconLeft={<Save size={16} />}>
          {isEdit ? 'Save changes' : 'Create product'}
        </Button>
      </div>
    </form>
  );
}
