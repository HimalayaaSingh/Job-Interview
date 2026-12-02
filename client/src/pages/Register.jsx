import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth, dashboardPath } from '../context/AuthContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Button, Input, Select } from '../components/ui/index.js';

export default function Register() {
  const { register, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  if (!loading && user) return <Navigate to={dashboardPath(user.role)} replace />;
  const submit = async (event) => {
    event.preventDefault(); setServerError('');
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (!['candidate', 'employer'].includes(form.role)) next.role = 'Choose candidate or employer.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { const created = await register({ ...form, name: form.name.trim(), email: form.email.trim() }); navigate(dashboardPath(created.role), { replace: true }); }
    catch (error) { setServerError(error.response?.data?.message || 'Unable to create your account. Check your connection and try again.'); }
    finally { setBusy(false); }
  };
  return <AuthLayout><p className="text-xs font-semibold uppercase tracking-widest text-accent">Get started</p><h1 className="mt-2 font-serif text-4xl leading-tight">Create an account</h1><p className="mt-2 text-sm text-ink-secondary">Choose how you’ll use Workboard.</p>
    {serverError && <div role="alert" className="mt-5 flex gap-2 rounded-control border border-status-red-bg bg-status-red-bg p-3 text-sm text-status-red-text"><AlertCircle size={17} className="mt-0.5 shrink-0" />{serverError}</div>}
    <form onSubmit={submit} noValidate className="mt-6 space-y-4"><Input id="register-name" label="Full name" autoComplete="name" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><Input id="register-email" label="Email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><Select id="register-role" label="I am joining as" value={form.role} error={errors.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="candidate">Candidate</option><option value="employer">Employer</option></Select><Input id="register-password" label="Password" type="password" autoComplete="new-password" hint="Use at least 8 characters." value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><Button type="submit" loading={busy} className="w-full">Create account</Button></form>
    <p className="mt-5 text-center text-sm text-ink-secondary">Already registered? <Link to="/login" className="font-medium text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Sign in</Link></p>
  </AuthLayout>;
}
