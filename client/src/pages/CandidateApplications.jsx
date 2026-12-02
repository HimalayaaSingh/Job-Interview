import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { Badge, Button, EmptyState, PageHeader, Skeleton } from '../components/ui/index.js';

export default function CandidateApplications() {
  const [applications, setApplications] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const { data } = await api.get('/applications/mine'); setApplications(data.applications || []); } catch (err) { setError(err.response?.data?.message || 'We could not load your applications.'); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  return <div><PageHeader title="My applications" description="Follow the status of the roles you have applied for." />{loading ? <div className="space-y-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-20 w-full" />)}</div> : error ? <EmptyState title="Applications unavailable" description={error} action={<Button variant="secondary" onClick={load}>Retry</Button>} /> : applications.length === 0 ? <EmptyState title="No applications yet" description="When you apply for a role, it will appear here." action={<Link to="/jobs" className="text-sm font-medium text-accent">Browse jobs</Link>} /> : <div className="divide-y divide-border rounded-card border border-border bg-white">{applications.map((application) => <article key={application._id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><h2 className="font-medium text-ink">{application.jobId?.title || 'Job opening'}</h2><p className="mt-1 text-sm text-ink-secondary">{application.jobId?.companyId?.name || 'Company'} · Applied {new Date(application.createdAt).toLocaleDateString()}</p></div><Badge tone={application.status}>{application.status}</Badge></article>)}</div>}</div>;
}
