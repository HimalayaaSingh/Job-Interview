import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Plus, Trash2, Upload } from 'lucide-react';
import { api } from '../services/api.js';
import { useToast } from '../components/ui/Toast.jsx';
import { Button, EmptyState, Input, PageHeader, Skeleton, Textarea } from '../components/ui/index.js';

const emptyEdu = () => ({ institution: '', degree: '', year: '' });
const emptyExp = () => ({ company: '', role: '', duration: '', description: '' });

export default function CandidateProfile() {
  const toast = useToast();
  const fileRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ phone: '', headline: '', education: [], skills: '', experience: [], links: { github: '', linkedin: '', portfolio: '' } });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setLoadError('');
    try {
      const { data } = await api.get('/candidate/profile');
      const p = data.profile || {};
      setProfile(p);
      setForm({
        phone: p.phone || '', headline: p.headline || '',
        education: p.education?.length ? p.education.map((e) => ({ institution: e.institution || '', degree: e.degree || '', year: e.year ? String(e.year) : '' })) : [],
        skills: (p.skills || []).join(', '),
        experience: p.experience?.length ? p.experience.map((e) => ({ company: e.company || '', role: e.role || '', duration: e.duration || '', description: e.description || '' })) : [],
        links: { github: p.links?.github || '', linkedin: p.links?.linkedin || '', portfolio: p.links?.portfolio || '' }
      });
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Could not load your profile.');
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const setLink = (key, value) => setForm((prev) => ({ ...prev, links: { ...prev.links, [key]: value } }));
  const setEdu = (index, field, value) => setForm((prev) => {
    const list = [...prev.education]; list[index] = { ...list[index], [field]: value }; return { ...prev, education: list };
  });
  const setExp = (index, field, value) => setForm((prev) => {
    const list = [...prev.experience]; list[index] = { ...list[index], [field]: value }; return { ...prev, experience: list };
  });
  const addEdu = () => setForm((prev) => ({ ...prev, education: [...prev.education, emptyEdu()] }));
  const removeEdu = (index) => setForm((prev) => ({ ...prev, education: prev.education.filter((_, i) => i !== index) }));
  const addExp = () => setForm((prev) => ({ ...prev, experience: [...prev.experience, emptyExp()] }));
  const removeExp = (index) => setForm((prev) => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }));

  const urlOk = (val) => !val || /^https?:\/\/\S+$/i.test(val.trim());

  const save = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.headline.length > 180) nextErrors.headline = 'Headline must be 180 characters or fewer.';
    if (form.phone.length > 30) nextErrors.phone = 'Phone must be 30 characters or fewer.';
    if (!urlOk(form.links.github)) nextErrors['links.github'] = 'Enter a valid http or https URL.';
    if (!urlOk(form.links.linkedin)) nextErrors['links.linkedin'] = 'Enter a valid http or https URL.';
    if (!urlOk(form.links.portfolio)) nextErrors['links.portfolio'] = 'Enter a valid http or https URL.';
    const skillList = form.skills.split(',').map((s) => s.trim()).filter(Boolean);
    if (skillList.length > 30) nextErrors.skills = 'No more than 30 skills.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const payload = {
        phone: form.phone.trim(), headline: form.headline.trim(),
        education: form.education.map((e) => ({ institution: e.institution.trim(), degree: e.degree.trim(), year: e.year ? Number(e.year) : undefined })),
        skills: skillList,
        experience: form.experience.map((e) => ({ company: e.company.trim(), role: e.role.trim(), duration: e.duration.trim(), description: e.description.trim() })),
        links: { github: form.links.github.trim(), linkedin: form.links.linkedin.trim(), portfolio: form.links.portfolio.trim() }
      };
      const { data } = await api.put('/candidate/profile', payload);
      setProfile(data.profile);
      toast('Profile saved.');
    } catch (err) {
      toast(err.response?.data?.message || 'Could not save your profile.', 'error');
    } finally { setSaving(false); }
  };

  const handleResume = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { toast('Only PDF files are accepted.', 'error'); return; }
    if (file.size > 2 * 1024 * 1024) { toast('Resume must be 2 MB or smaller.', 'error'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const { data } = await api.post('/candidate/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(data.profile);
      toast('Resume uploaded.');
    } catch (err) {
      toast(err.response?.data?.message || 'Could not upload your resume.', 'error');
    } finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  if (loading) return <div className="max-w-2xl space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-96 w-full" /></div>;
  if (loadError) return <EmptyState title="Profile unavailable" description={loadError} action={<Button variant="secondary" onClick={load}>Retry</Button>} />;

  return <div className="max-w-2xl">
    <PageHeader title="Candidate profile" description="Keep your profile up to date so employers can learn about you." />

    {/* Resume upload block */}
    <section className="mb-6 rounded-card border border-border bg-white p-5">
      <h2 className="font-medium text-ink">Resume</h2>
      <p className="mt-1 text-sm text-ink-secondary">Upload a PDF file (max 2 MB). This is attached to every application you submit.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {profile?.resumeUrl ? <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-accent">View current resume<ExternalLink size={14} /></a> : <span className="text-sm text-ink-muted">No resume uploaded yet.</span>}
        <input ref={fileRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={handleResume} />
        <Button variant="secondary" onClick={() => fileRef.current?.click()} loading={uploading}><Upload size={16} />{profile?.resumeUrl ? 'Replace' : 'Upload'}</Button>
      </div>
    </section>

    <form onSubmit={save} noValidate className="space-y-6">
      {/* Basics */}
      <section className="space-y-4">
        <h2 className="font-medium text-ink">Basics</h2>
        <Input id="profile-headline" label="Headline" placeholder="e.g. Computer science student interested in product engineering" maxLength={180} value={form.headline} error={errors.headline} onChange={(e) => set('headline', e.target.value)} />
        <Input id="profile-phone" label="Phone" placeholder="+91 98765 43210" maxLength={30} value={form.phone} error={errors.phone} onChange={(e) => set('phone', e.target.value)} />
      </section>

      {/* Skills */}
      <section className="space-y-4">
        <h2 className="font-medium text-ink">Skills</h2>
        <Input id="profile-skills" label="Skills" hint="Separate with commas. Max 30." placeholder="e.g. javascript, react, node.js" value={form.skills} error={errors.skills} onChange={(e) => set('skills', e.target.value)} />
      </section>

      {/* Education */}
      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="font-medium text-ink">Education</h2><Button type="button" variant="secondary" onClick={addEdu}><Plus size={16} />Add</Button></div>
        {form.education.map((edu, i) => <div key={i} className="rounded-card border border-border bg-white p-4 space-y-3">
          <div className="flex items-start justify-between"><span className="text-sm font-medium text-ink-secondary">Entry {i + 1}</span><button type="button" onClick={() => removeEdu(i)} className="rounded-control p-1 text-status-red-text hover:bg-status-red-bg" aria-label="Remove"><Trash2 size={15} /></button></div>
          <Input id={'edu-inst-' + i} label="Institution" maxLength={160} value={edu.institution} onChange={(e) => setEdu(i, 'institution', e.target.value)} />
          <Input id={'edu-deg-' + i} label="Degree" maxLength={120} value={edu.degree} onChange={(e) => setEdu(i, 'degree', e.target.value)} />
          <Input id={'edu-year-' + i} label="Year" type="number" min={1900} max={2200} value={edu.year} onChange={(e) => setEdu(i, 'year', e.target.value)} />
        </div>)}
      </section>

      {/* Experience */}
      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="font-medium text-ink">Experience</h2><Button type="button" variant="secondary" onClick={addExp}><Plus size={16} />Add</Button></div>
        {form.experience.map((exp, i) => <div key={i} className="rounded-card border border-border bg-white p-4 space-y-3">
          <div className="flex items-start justify-between"><span className="text-sm font-medium text-ink-secondary">Entry {i + 1}</span><button type="button" onClick={() => removeExp(i)} className="rounded-control p-1 text-status-red-text hover:bg-status-red-bg" aria-label="Remove"><Trash2 size={15} /></button></div>
          <Input id={'exp-company-' + i} label="Company" maxLength={160} value={exp.company} onChange={(e) => setExp(i, 'company', e.target.value)} />
          <Input id={'exp-role-' + i} label="Role" maxLength={120} value={exp.role} onChange={(e) => setExp(i, 'role', e.target.value)} />
          <Input id={'exp-dur-' + i} label="Duration" maxLength={80} placeholder="e.g. Jan 2025 – Present" value={exp.duration} onChange={(e) => setExp(i, 'duration', e.target.value)} />
          <Textarea id={'exp-desc-' + i} label="Description" maxLength={2000} value={exp.description} onChange={(e) => setExp(i, 'description', e.target.value)} />
        </div>)}
      </section>

      {/* Links */}
      <section className="space-y-4">
        <h2 className="font-medium text-ink">Links</h2>
        <Input id="profile-github" label="GitHub" type="url" placeholder="https://github.com/username" value={form.links.github} error={errors['links.github']} onChange={(e) => setLink('github', e.target.value)} />
        <Input id="profile-linkedin" label="LinkedIn" type="url" placeholder="https://linkedin.com/in/username" value={form.links.linkedin} error={errors['links.linkedin']} onChange={(e) => setLink('linkedin', e.target.value)} />
        <Input id="profile-portfolio" label="Portfolio" type="url" placeholder="https://example.com" value={form.links.portfolio} error={errors['links.portfolio']} onChange={(e) => setLink('portfolio', e.target.value)} />
      </section>

      {/* Sticky save bar */}
      <div className="sticky bottom-0 flex justify-end gap-2 border-t border-border bg-page py-4">
        <Button type="submit" loading={saving}>Save profile</Button>
      </div>
    </form>
  </div>;
}
