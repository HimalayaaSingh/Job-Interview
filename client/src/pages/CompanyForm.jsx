import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useToast } from '../components/ui/Toast.jsx';
import { Button, EmptyState, Input, PageHeader, Skeleton, Textarea } from '../components/ui/index.js';

const emptyCompany = { name: '', description: '', website: '', logo: '', location: '' };
export default function CompanyForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [company, setCompany] = useState(null);
  const [form, setForm] = useState(emptyCompany);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/companies/mine').then(({ data }) => {
      if (!active) return;
      setCompany(data.company);
      if (data.company) setForm({
        name: data.company.name || '', description: data.company.description || '',
        website: data.company.website || '', logo: data.company.logo || '', location: data.company.location || ''
      });
    }).catch((err) => { if (active) setLoadError(err.response?.data?.message || 'We could not load your company profile.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const set = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter a company name with at least 2 characters.';
    if (form.name.trim().length > 160) nextErrors.name = 'Company name must be 160 characters or fewer.';
    if (form.description.length > 5000) nextErrors.description = 'Description must be 5000 characters or fewer.';
    if (form.location.length > 160) nextErrors.location = 'Location must be 160 characters or fewer.';
    for (const field of ['website', 'logo']) if (form[field] && !/^https?:\/\/\S+$/i.test(form[field].trim())) nextErrors[field] = 'Enter a valid http or https URL.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      const { data } = company
        ? await api.put('/companies/mine', form)
        : await api.post('/companies/mine', form);
      setCompany(data.company);
      toast('Company profile saved.');
      navigate(location.state?.returnTo || '/employer', { replace: true });
    } catch (err) {
      toast(err.response?.data?.message || 'Could not save your company profile.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="max-w-2xl space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-64 w-full" /></div>;
  if (loadError) return <EmptyState title="Company profile unavailable" description={loadError} action={<Button variant="secondary" onClick={() => window.location.reload()}>Retry</Button>} />;

  return <div className="max-w-2xl">
    <PageHeader title={company ? 'Company profile' : 'Set up your company'} description="Add the details employers see alongside your job listings." />
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input id="company-name" label="Company name" required maxLength={160} value={form.name} error={errors.name} onChange={(event) => set('name', event.target.value)} />
      <Textarea id="company-description" label="Description" maxLength={5000} value={form.description} error={errors.description} onChange={(event) => set('description', event.target.value)} />
      <Input id="company-location" label="Location" maxLength={160} placeholder="City, country" value={form.location} error={errors.location} onChange={(event) => set('location', event.target.value)} />
      <Input id="company-website" label="Website" type="url" placeholder="https://example.com" value={form.website} error={errors.website} onChange={(event) => set('website', event.target.value)} />
      <Input id="company-logo" label="Logo URL" type="url" placeholder="https://example.com/logo.png" value={form.logo} error={errors.logo} onChange={(event) => set('logo', event.target.value)} />
      <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => navigate(company ? '/employer' : '/')}>Cancel</Button><Button type="submit" loading={busy}>{company ? 'Save profile' : 'Create company profile'}</Button></div>
    </form>
  </div>;
}

