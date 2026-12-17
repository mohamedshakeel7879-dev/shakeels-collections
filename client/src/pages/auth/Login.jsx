import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Button, Checkbox, Input, PasswordInput } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AuthShell from './AuthShell';
import { safeRedirect } from '../../routes/guards';


export default function Login() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Please enter a valid email address';
    if (!form.password) found.password = 'Please enter your password';
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const user = await login(form);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(safeRedirect(params.get('redirect'), user.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your Shakeel'S account"
      footer={
        <>
          New to Shakeel'S?{' '}
          <Link className="link" to={`/register${params.get('redirect') ? `?redirect=${encodeURIComponent(params.get('redirect'))}` : ''}`}>
            Create an account
          </Link>
        </>
      }
    >
      <form className="auth__form" onSubmit={submit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Input label="Email address" type="email" icon={<Mail size={18} />} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoComplete="email" required />
        <PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} autoComplete="current-password" required />
        <div className="auth__row">
          <Checkbox label="Remember me" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
          <Link to="/forgot-password" className="link">Forgot password?</Link>
        </div>
        <Button type="submit" size="lg" fullWidth loading={loading}>Log in</Button>
      </form>
      {import.meta.env.DEV && (
        <p className="auth__demo">
          <strong>Demo accounts (development only)</strong>
          <br />
          Customer: customer@example.com / Customer123
          <br />
          Admin: the ADMIN_EMAIL / ADMIN_PASSWORD from server/.env
        </p>
      )}
    </AuthShell>
  );
}
