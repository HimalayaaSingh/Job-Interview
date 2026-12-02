import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, FileText, Star, Upload, Users } from 'lucide-react';
import { api } from '../services/api.js';
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui/index.js';

export default function CandidateDashboard() {
  const [applications, setApplications] = useState([]);
  const [hasResume, setHasResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [appsRes, profileRes] = await Promise.all([
        api.get('/applications/mine'),
        api.get('/candidate/profile')
      ]);
      setApplications(appsRes.data.applications || []);
      setHasResume(Boolean(profileRes.data.profile?.resumeUrl));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your dashboard.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalApps = applications.length;
  const shortlisted = applications.filter((a) => a.status === 'shortlisted').length;
  const interviews = applications.filter((a) => a.status === 'interview').length;

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-2/3" /><div className="grid gap-4 sm:grid-cols-3"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div><Skeleton className="h-64 w-full" /></div>;
  if (error) return <EmptyState title="Dashboard unavailable" description={error} action={<Button variant="secondary" onClick={load}>Retry</Button>} />;

  return <div>
    <PageHeader title="Candidate dashboard" description="Track your applications and manage your profile." />

    {hasResume === false && <div className="mb-6 flex items-center gap-3 rounded-card border border-status-amber-bg bg-status-amber-bg/30 px-4 py-3">
      <Upload size={18} className="shrink-0 text-status-amber-text" />
      <p className="text-sm text-ink">Add a resume to start applying.</p>
      <Link to="/candidate/profile" className="ml-auto text-sm font-medium text-accent">Go to profile</Link>
    </div>}

    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-control bg-accent-tint text-accent"><BriefcaseBusiness size={18} /></span><div><p className="text-sm text-ink-secondary">Applications</p><p className="mt-1 text-2xl font-semibold text-ink">{totalApps}</p></div></div></Card>
      <Card className="p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-control bg-status-green-bg text-status-green-text"><Star size={18} /></span><div><p className="text-sm text-ink-secondary">Shortlisted</p><p className="mt-1 text-2xl font-semibold text-ink">{shortlisted}</p></div></div></Card>
      <Card className="p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-control bg-status-amber-bg text-status-amber-text"><Users size={18} /></span><div><p className="text-sm text-ink-secondary">Interviews</p><p className="mt-1 text-2xl font-semibold text-ink">{interviews}</p></div></div></Card>
    </div>

    <div className="mt-8">
      <div className="flex items-end justify-between gap-4">
        <div><h2 className="font-serif text-2xl text-ink">Recent applications</h2><p className="mt-1 text-sm text-ink-secondary">Your latest submissions and their current status.</p></div>
        {applications.length > 0 && <Link to="/candidate/applications" className="text-sm font-medium text-accent">View all</Link>}
      </div>

      {applications.length === 0
        ? <EmptyState title="No applications yet" description="When you apply for a role, it will appear here." action={<Link to="/jobs" className="text-sm font-medium text-accent">Browse jobs</Link>} />
        : <div className="mt-4 divide-y divide-border rounded-card border border-border bg-white">
          {applications.slice(0, 5).map((application) => <article key={application._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-control bg-page text-ink-muted"><FileText size={16} /></span>
              <div>
                <h3 className="font-medium text-ink">{application.jobId?.title || 'Job opening'}</h3>
                <p className="mt-0.5 text-sm text-ink-secondary">{application.jobId?.companyId?.name || 'Company'} · Applied {new Date(application.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <Badge tone={application.status}>{application.status}</Badge>
          </article>)}
        </div>}
    </div>
  </div>;
}
