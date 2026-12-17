import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, PasswordInput } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AuthShell from './AuthShell';
import { safeRedirect } from '../../routes/guards';

const PHONE = /^\+?[0-9\s()-]{7,20}$/;

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your full name';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Please enter a valid email address';
  if (!PHONE.test(f.phone.trim())) e.phone = 'Please enter a valid phone number';
  if (f.password.length < 8) e.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(f.password) || !/[0-9]/.test(f.password)) e.password = 'Use at least one letter and one number';
  if (f.confirmPassword !== f.password) e.confirmPassword = 'Passwords do not match';
  return e;
}

export default function Register() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to Shakeel'S Collections, ${user.name.split(' ')[0]}!`);
      navigate(safeRedirect(params.get('redirect')), { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.errors) setErrors(Object.fromEntries(err.errors.map((x) => [x.field, x.message])));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Track orders, save your wishlist and check out faster."
      footer={
        <>
          Already have an account? <Link className="link" to="/login">Log in</Link>
        </>
      }
    >
      <form className="auth__form" onSubmit={submit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Input label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" required />
        <Input label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" required />
        <Input label="Phone number" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" placeholder="+971 5X XXX XXXX" required />
        <PasswordInput value={form.password} onChange={set('password')} error={errors.password} hint="At least 8 characters with a letter and a number" autoComplete="new-password" required />
        <PasswordInput label="Confirm password" value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" required />
        <Button type="submit" size="lg" fullWidth loading={loading}>Create account</Button>
        <p className="text-muted" style={{ fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          By creating an account you agree to our <Link to="/terms" className="link">Terms</Link> and{' '}
          <Link to="/privacy-policy" className="link">Privacy Policy</Link>.
        </p>
      </form>
    </AuthShell>
  );
}
