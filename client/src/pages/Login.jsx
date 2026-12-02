import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth, dashboardPath } from '../context/AuthContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Button, Input } from '../components/ui/index.js';

export default function Login() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  if (!loading && user) return <Navigate to={dashboardPath(user.role)} replace />;
  const submit = async (event) => {
    event.preventDefault(); setServerError('');
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { const loggedIn = await login({ email: form.email.trim(), password: form.password }); navigate(dashboardPath(loggedIn.role), { replace: true }); }
    catch (error) { setServerError(error.response?.data?.message || 'Unable to sign in. Check your connection and try again.'); }
    finally { setBusy(false); }
  };
  return <AuthLayout><p className="text-xs font-semibold uppercase tracking-widest text-accent">Your account</p><h1 className="mt-2 font-serif text-4xl leading-tight">Sign in</h1><p className="mt-2 text-sm text-ink-secondary">Continue to your Workboard account.</p>
    {serverError && <div role="alert" className="mt-5 flex gap-2 rounded-control border border-status-red-bg bg-status-red-bg p-3 text-sm text-status-red-text"><AlertCircle size={17} className="mt-0.5 shrink-0" />{serverError}</div>}
    <form onSubmit={submit} noValidate className="mt-6 space-y-4"><Input id="login-email" label="Email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><Input id="login-password" label="Password" type="password" autoComplete="current-password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><Button type="submit" loading={busy} className="w-full">Sign in</Button></form>
    <p className="mt-5 text-center text-sm text-ink-secondary">New to Workboard? <Link to="/register" className="font-medium text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Create an account</Link></p>
  </AuthLayout>;
}
