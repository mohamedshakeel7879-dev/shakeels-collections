import { useState } from 'react';
import { Button, Input, PasswordInput, Select } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { userApi } from '../../services';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { UAE_EMIRATES } from '../../utils/constants';
import { formatDate } from '../../utils/format';

const fieldErrors = (err) => Object.fromEntries((err.errors || []).map((e) => [e.field, e.message]));

export default function Profile() {
  useDocumentTitle('My Profile');
  const { user, setUser, applyToken } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    address: user.savedAddress?.address || '',
    city: user.savedAddress?.city || '',
    emirate: user.savedAddress?.emirate || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaving, setPwSaving] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setP = (k) => (e) => setPw((f) => ({ ...f, [k]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const res = await userApi.updateProfile({
        name: form.name,
        email: form.email,
        phone: form.phone,
        savedAddress: { address: form.address, city: form.city, emirate: form.emirate },
      });
      setUser(res.user);
      toast.success('Your profile has been updated');
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return setPwErrors({ confirm: 'Passwords do not match' });
    setPwSaving(true);
    setPwErrors({});
    try {
      const res = await userApi.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      applyToken(res.token);
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password changed. Other devices have been logged out.');
    } catch (err) {
      setPwErrors(err.errors ? fieldErrors(err) : { currentPassword: err.message });
    } finally {
      setPwSaving(false);
    }
    return undefined;
  };

  return (
    <>
      <form className="card" onSubmit={saveProfile} noValidate>
        <h2>Account details</h2>
        <p className="text-muted" style={{ margin: '4px 0 20px' }}>Member since {formatDate(user.createdAt)}</p>
        <div className="form-grid">
          <Input label="Full name" value={form.name} onChange={set('name')} error={errors.name} required autoComplete="name" />
          <Input label="Phone number" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
          <Input label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} required autoComplete="email" className="span-2" />
          <Input label="Saved delivery address" value={form.address} onChange={set('address')} className="span-2" placeholder="Building / villa, street, area" />
          <Input label="City / area" value={form.city} onChange={set('city')} />
          <Select label="Emirate" value={form.emirate} onChange={set('emirate')} options={UAE_EMIRATES} placeholder="Choose emirate" />
        </div>
        <Button type="submit" variant="dark" loading={saving} style={{ marginTop: 24 }}>Save changes</Button>
      </form>

      <form className="card" onSubmit={savePassword} noValidate>
        <h2>Change password</h2>
        <div className="form-grid" style={{ marginTop: 20 }}>
          <PasswordInput label="Current password" value={pw.currentPassword} onChange={setP('currentPassword')} error={pwErrors.currentPassword} autoComplete="current-password" className="span-2" />
          <PasswordInput label="New password" value={pw.newPassword} onChange={setP('newPassword')} error={pwErrors.newPassword} hint="At least 8 characters with a letter and a number" autoComplete="new-password" />
          <PasswordInput label="Confirm new password" value={pw.confirm} onChange={setP('confirm')} error={pwErrors.confirm} autoComplete="new-password" />
        </div>
        <Button type="submit" variant="dark" loading={pwSaving} style={{ marginTop: 24 }}>Update password</Button>
      </form>
    </>
  );
}
