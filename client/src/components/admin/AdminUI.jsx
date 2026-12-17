import { useRef, useState } from 'react';
import { Upload, X, Star, Link2 } from 'lucide-react';
import { Button, Modal, Spinner } from '../ui';
import { adminApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { assetUrl } from '../../utils/asset';

/* Shared pieces of the admin dashboard. */

export function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="admin-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="admin-header__actions">{actions}</div>}
    </header>
  );
}

export function StatCard({ label, value, icon: Icon, tone = 'light', hint }) {
  return (
    <div className={`stat stat--${tone}`}>
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        {Icon && (
          <span className="stat__icon">
            <Icon size={18} />
          </span>
        )}
      </div>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="stat__hint">{hint}</span>}
    </div>
  );
}

/** On/off switch. */
export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className={`toggle ${disabled ? 'is-disabled' : ''}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
      <span className="toggle__track" aria-hidden="true">
        <span className="toggle__thumb" />
      </span>
      {label && <span className="toggle__label">{label}</span>}
    </label>
  );
}

/** "Are you sure?" dialog for deletes and other irreversible actions. */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onConfirm, onClose, loading }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}

/**
 * Image picker for products, banners and categories.
 * Uploads to the server and keeps a list of image URLs; the first one is the main image.
 */
export function ImageUploader({ value = [], onChange, max = 8, folder = 'products', label = 'Images' }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');

  const upload = async (files) => {
    if (!files?.length) return;
    const room = max - value.length;
    if (room <= 0) return toast.error(`You can add up to ${max} image${max > 1 ? 's' : ''}`);
    setUploading(true);
    try {
      const urls = await adminApi.upload([...files].slice(0, room), folder);
      onChange([...value, ...urls]);
      toast.success(`${urls.length} image${urls.length > 1 ? 's' : ''} uploaded`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
    return undefined;
  };

  const addUrl = () => {
    if (!/^(https?:\/\/|\/)/.test(url.trim())) return toast.error('Enter a full image address starting with https://');
    onChange([...value, url.trim()].slice(0, max));
    setUrl('');
    return undefined;
  };

  return (
    <div className="uploader">
      <p className="field__label">
        {label} <span className="text-muted">({value.length}/{max})</span>
      </p>
      <div className="uploader__grid">
        {value.map((src, i) => (
          <div key={src} className={`uploader__item ${i === 0 ? 'is-main' : ''}`}>
            <img src={assetUrl(src)} alt={`Image ${i + 1}`} />
            {i === 0 && max > 1 && <span className="uploader__main">Main</span>}
            <div className="uploader__tools">
              {i > 0 && (
                <button type="button" onClick={() => onChange([src, ...value.filter((v) => v !== src)])} aria-label="Make main image" title="Make main image">
                  <Star size={14} />
                </button>
              )}
              <button type="button" onClick={() => onChange(value.filter((v) => v !== src))} aria-label="Remove image" title="Remove">
                <X size={14} />
              </button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            className="uploader__add"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              upload(e.dataTransfer.files);
            }}
            disabled={uploading}
          >
            {uploading ? <Spinner size={22} /> : <Upload size={22} />}
            <span>{uploading ? 'Uploading…' : 'Upload or drop'}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={max > 1}
        hidden
        onChange={(e) => upload(e.target.files)}
      />
      {value.length < max && (
        <div className="uploader__url">
          <Link2 size={16} aria-hidden="true" />
          <input type="url" placeholder="…or paste an image link" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Image link" />
          <Button size="sm" variant="outline" onClick={addUrl} disabled={!url}>Add</Button>
        </div>
      )}
      <p className="field__hint">JPG, PNG or WebP, up to 5 MB each. Square or portrait (4:5) photos look best.</p>
    </div>
  );
}
