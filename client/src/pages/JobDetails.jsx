import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { Avatar, Badge, Button, EmptyState, Modal, Skeleton, Textarea } from '../components/ui/index.js';

function dateLabel(date) {
  return new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}
function daysLeft(deadline) {
  return Math.max(0, Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000));
}
export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [appliedStatus, setAppliedStatus] = useState('');
  const [hasResume, setHasResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const promises = [api.get('/jobs/' + id)];
    if (user?.role === 'candidate') promises.push(api.get('/candidate/profile'));
    Promise.all(promises)
      .then(([jobRes, profileRes]) => {
        if (!active) return;
        setJob(jobRes.data.job);
        setHasApplied(Boolean(jobRes.data.hasApplied));
        if (profileRes) setHasResume(Boolean(profileRes.data.profile?.resumeUrl));
      })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'We could not load this job. Try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, user?.id]);

  // Also fetch application status if already applied
  useEffect(() => {
    if (!hasApplied || !user || user.role !== 'candidate') return;
    let active = true;
    api.get('/applications/mine').then(({ data }) => {
      if (!active) return;
      const app = (data.applications || []).find((a) => {
        const jid = a.jobId?._id || a.jobId;
        return jid === id;
      });
      if (app) setAppliedStatus(app.status);
    }).catch(() => {});
    return () => { active = false; };
  }, [hasApplied, user?.id, id]);

  const submitApplication = async () => {
    setApplying(true);
    try {
      await api.post('/jobs/' + id + '/apply', { coverLetter: coverLetter.trim() || undefined });
      setHasApplied(true);
      setAppliedStatus('applied');
      setApplyOpen(false);
      toast('Application submitted.');
    } catch (err) {
      toast(err.response?.data?.message || 'Could not submit your application.', 'error');
    } finally { setApplying(false); }
  };

  if (loading) return <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"><div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-5 w-1/2" /><Skeleton className="mt-8 h-48 w-full" /></div><Skeleton className="h-64 w-full" /></div>;
  if (error || !job) return <EmptyState title="Job not available" description={error || 'This job may have closed or expired.'} action={<Link to="/jobs" className="inline-flex items-center gap-2 text-sm font-medium text-accent"><ArrowLeft size={16} />Browse jobs</Link>} />;

  const company = job.companyId?.name || 'Company';
  const days = daysLeft(job.deadline);
  const expired = days === 0;

  // Apply panel logic
  let applyPanel = null;
  if (!user) {
    applyPanel = <Link to="/login" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-control border border-accent bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover">Login to apply<ArrowUpRight size={15} /></Link>;
  } else if (user.role === 'candidate') {
    if (expired) {
      applyPanel = <p className="mt-6 text-center text-sm text-ink-muted">Applications closed</p>;
    } else if (hasApplied) {
      applyPanel = <div className="mt-6 flex items-center justify-center gap-2 rounded-control border border-border bg-page px-4 py-2.5 text-sm font-medium text-ink-secondary"><Check size={16} />Applied{appliedStatus && appliedStatus !== 'applied' ? <Badge tone={appliedStatus} className="ml-1">{appliedStatus}</Badge> : null}</div>;
    } else if (hasResume === false) {
      applyPanel = <Link to="/candidate/profile" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-control border border-accent bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover">Upload a resume to apply<ArrowUpRight size={15} /></Link>;
    } else if (hasResume) {
      applyPanel = <Button className="mt-6 w-full" onClick={() => setApplyOpen(true)}>Apply now</Button>;
    }
  }
  // employer/admin → no apply panel

  return <div>
    <Link to="/jobs" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent-hover"><ArrowLeft size={16} />All jobs</Link>
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <main className="min-w-0">
        <header className="border-b border-border pb-6">
          <div className="flex items-start gap-4"><Avatar name={company} className="h-12 w-12 text-base" /><div className="min-w-0"><p className="text-sm text-ink-secondary">{company}</p><h1 className="mt-1 font-serif text-4xl leading-tight text-ink">{job.title}</h1><p className="mt-2 text-sm text-ink-secondary">{job.location} · {job.workMode}</p></div></div>
          <div className="mt-4 flex flex-wrap items-center gap-2"><Badge>{job.type}</Badge>{job.skills?.slice(0, 3).map((skill) => <span key={skill} className="rounded-control bg-status-gray-bg px-2 py-1 text-xs text-status-gray-text">{skill}</span>)}</div>
        </header>
        <section className="border-b border-border py-6"><h2 className="font-serif text-2xl text-ink">About the role</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-secondary">{job.description}</p></section>
        {job.eligibility && <section className="border-b border-border py-6"><h2 className="font-serif text-2xl text-ink">Eligibility</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-secondary">{job.eligibility}</p></section>}
        {job.skills?.length > 0 && <section className="py-6"><h2 className="font-serif text-2xl text-ink">Skills</h2><div className="mt-3 flex flex-wrap gap-2">{job.skills.map((skill) => <span key={skill} className="rounded-control bg-status-gray-bg px-3 py-1.5 text-sm text-status-gray-text">{skill}</span>)}</div></section>}
      </main>
      <aside className="lg:sticky lg:top-24">
        <section className="rounded-card border border-border bg-white p-5">
          <h2 className="font-medium text-ink">Role details</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div><dt className="text-ink-muted">Salary</dt><dd className="mt-1 font-medium text-ink">{job.salary || 'Not specified'}</dd></div>
            <div><dt className="text-ink-muted">Closes</dt><dd className={'mt-1 font-medium ' + (days < 3 ? 'text-status-red-text' : 'text-ink')}>{dateLabel(job.deadline)} ({expired ? 'Closed' : days + ' ' + (days === 1 ? 'day' : 'days') + ' left'})</dd></div>
            <div><dt className="text-ink-muted">Work mode</dt><dd className="mt-1 font-medium capitalize text-ink">{job.workMode}</dd></div>
            <div><dt className="text-ink-muted">Experience</dt><dd className="mt-1 font-medium text-ink">{job.experience || 'Not specified'}</dd></div>
          </dl>
          {applyPanel}
        </section>
      </aside>
    </div>

    <Modal open={applyOpen} title={'Apply for ' + job.title} onClose={() => !applying && setApplyOpen(false)} onConfirm={submitApplication} confirmLabel="Submit application" busy={applying}>
      <p className="text-sm text-ink-secondary">Your resume will be attached automatically from your profile.</p>
      <div className="mt-4">
        <Textarea id="apply-cover-letter" label="Cover letter (optional)" placeholder="Tell the employer why you are a good fit for this role." maxLength={3000} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
      </div>
    </Modal>
  </div>;
}
