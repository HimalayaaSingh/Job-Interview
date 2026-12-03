import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { useToast } from '../components/ui/Toast.jsx';
import { Button, EmptyState, Input, PageHeader, Select, Skeleton, Textarea } from '../components/ui/index.js';

function tomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}
const initialForm = () => ({ title: '', description: '', type: 'job', location: '', workMode: 'remote', skills: '', salary: '', experience: '', eligibility: '', deadline: tomorrowDate() });

export default function EmployerJobForm() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: companyData } = await api.get('/companies/mine');
        if (!companyData.company) {
          navigate('/employer/company', { replace: true, state: { returnTo: location.pathname } });
          return;
        }
        if (id) {
          const { data } = await api.get('/jobs/mine/' + id);
          const job = data.job;
          if (!job) throw new Error('Job not found in your employer account.');
          if (active) setForm({
            title: job.title || '', description: job.description || '', type: job.type || 'job',
            location: job.location || '', workMode: job.workMode || 'remote', skills: (job.skills || []).join(', '),
            salary: job.salary || '', experience: job.experience || '', eligibility: job.eligibility || '',
            deadline: new Date(job.deadline).toISOString().slice(0, 10)
          });
        }
      } catch (err) {
        if (active) setLoadError(err.response?.data?.message || err.message || 'We could not load this job form.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [id, location.pathname, navigate]);

  const set = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.title.trim().length < 3) nextErrors.title = 'Enter a job title with at least 3 characters.';
    if (!form.description.trim()) nextErrors.description = 'Add a description of the role.';
    if (!form.type) nextErrors.type = 'Choose a job type.';
    if (!form.location.trim()) nextErrors.location = 'Enter a location.';
    if (!form.workMode) nextErrors.workMode = 'Choose a work mode.';
    if (!form.deadline || new Date(form.deadline + 'T23:59:59') <= new Date()) nextErrors.deadline = 'Choose a future deadline.';
    if (form.skills.split(',').filter((skill) => skill.trim()).length > 20) nextErrors.skills = 'Add no more than 20 skills.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    const payload = {
      ...form,
      title: form.title.trim(), description: form.description.trim(), location: form.location.trim(),
      skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
      salary: form.salary.trim(), experience: form.experience.trim(), eligibility: form.eligibility.trim(),
      deadline: new Date(form.deadline + 'T23:59:59').toISOString()
    };
    try {
      if (id) await api.put('/jobs/' + id, payload);
      else await api.post('/jobs', payload);
      toast(id ? 'Job changes saved.' : 'Job posted.');
      navigate('/employer', { replace: true });
    } catch (err) {
      toast(err.response?.data?.message || 'Could not save this job.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="max-w-2xl space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-96 w-full" /></div>;
  if (loadError) return <EmptyState title="Job form unavailable" description={loadError} action={<Button variant="secondary" onClick={() => navigate('/employer')}>Back to dashboard</Button>} />;

  return <div className="max-w-2xl">
    <PageHeader title={id ? 'Edit job' : 'Post a job'} description="Share the role details candidates need to decide if it is a fit." />
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input id="job-title" label="Job title" required maxLength={180} value={form.title} error={errors.title} onChange={(event) => set('title', event.target.value)} />
      <Textarea id="job-description" label="Description" required maxLength={12000} value={form.description} error={errors.description} onChange={(event) => set('description', event.target.value)} />
      <Select id="job-type" label="Type" value={form.type} error={errors.type} onChange={(event) => set('type', event.target.value)}><option value="job">Job</option><option value="internship">Internship</option></Select>
      <Select id="job-work-mode" label="Work mode" value={form.workMode} error={errors.workMode} onChange={(event) => set('workMode', event.target.value)}><option value="remote">Remote</option><option value="onsite">Onsite</option><option value="hybrid">Hybrid</option></Select>
      <Input id="job-location" label="Location" required maxLength={160} placeholder="City or remote" value={form.location} error={errors.location} onChange={(event) => set('location', event.target.value)} />
      <Input id="job-skills" label="Skills" hint="Separate skills with commas." value={form.skills} error={errors.skills} onChange={(event) => set('skills', event.target.value)} />
      <Input id="job-salary" label="Salary" placeholder="e.g. ₹6–8 LPA" value={form.salary} onChange={(event) => set('salary', event.target.value)} />
      <Input id="job-experience" label="Experience" placeholder="e.g. Fresher, 0–2 years" value={form.experience} onChange={(event) => set('experience', event.target.value)} />
      <Input id="job-deadline" label="Application deadline" type="date" min={tomorrowDate()} required value={form.deadline} error={errors.deadline} onChange={(event) => set('deadline', event.target.value)} />
      <Textarea id="job-eligibility" label="Eligibility" maxLength={2000} value={form.eligibility} onChange={(event) => set('eligibility', event.target.value)} />
      <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => navigate('/employer')}>Cancel</Button><Button type="submit" loading={busy}>{id ? 'Save changes' : 'Publish job'}</Button></div>
    </form>
  </div>;
}
