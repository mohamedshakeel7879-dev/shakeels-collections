import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Input, PasswordInput } from '../../components/ui';
import { authApi } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AuthShell from './AuthShell';

export function ForgotPassword() {
  useDocumentTitle('Forgot password');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address');
    setError('');
    setLoading(true);
    try {
      setResult(await authApi.forgotPassword(email));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    return undefined;
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={<Link className="link" to="/login">Back to log in</Link>}
    >
      {result ? (
        <div className="auth__form">
          <p className="form-success" role="status">{result.message}</p>
          {result.devResetUrl && (
            <p className="auth__demo">
              <strong>Development mode:</strong> email isn't configured, so here is the reset link:
              <br />
              <a className="link" href={result.devResetUrl}>Open reset link</a>
            </p>
          )}
        </div>
      ) : (
        <form className="auth__form" onSubmit={submit} noValidate>
          <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} autoComplete="email" required />
          <Button type="submit" size="lg" fullWidth loading={loading}>Send reset link</Button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  useDocumentTitle('Reset password');
  const { token } = useParams();
  const { applyToken } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      found.password = 'At least 8 characters with a letter and a number';
    }
    if (form.password !== form.confirmPassword) found.confirmPassword = 'Passwords do not match';
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    setError('');
    try {
      const res = await authApi.resetPassword({ token, ...form });
      applyToken(res.token, res.user);
      toast.success('Your password has been reset. You are now logged in.');
      navigate(res.user.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" footer={<Link className="link" to="/forgot-password">Request a new link</Link>}>
      <form className="auth__form" onSubmit={submit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}
        <PasswordInput label="New password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} autoComplete="new-password" />
        <PasswordInput label="Confirm new password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} error={errors.confirmPassword} autoComplete="new-password" />
        <Button type="submit" size="lg" fullWidth loading={loading}>Reset password</Button>
      </form>
    </AuthShell>
  );
}
