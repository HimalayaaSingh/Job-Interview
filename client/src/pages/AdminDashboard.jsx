import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, BriefcaseBusiness, FileText, Building2 } from 'lucide-react';
import { api } from '../services/api.js';
import { Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui/index.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load dashboard stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const statBlocks = stats ? [
    { label: 'Total users', value: stats.users.total, icon: Users, bg: 'bg-accent-tint', fg: 'text-accent' },
    { label: 'Employers', value: stats.users.byRole.employer, icon: Building2, bg: 'bg-status-amber-bg', fg: 'text-status-amber-text' },
    { label: 'Candidates', value: stats.users.byRole.candidate, icon: Users, bg: 'bg-status-green-bg', fg: 'text-status-green-text' },
    { label: 'Open jobs', value: stats.jobs.byStatus.open, icon: BriefcaseBusiness, bg: 'bg-accent-tint', fg: 'text-accent' },
    { label: 'Applications', value: stats.applications.total, icon: FileText, bg: 'bg-status-gray-bg', fg: 'text-status-gray-text' },
  ] : [];

  return <div>
    <PageHeader title="Admin dashboard" description="Platform overview and management tools." />
    {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div>
      : error ? <EmptyState title="Dashboard unavailable" description={error} action={<Button variant="secondary" onClick={load}>Retry</Button>} />
        : <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statBlocks.map((block) => <Card key={block.label} className="p-5"><div className="flex items-center gap-3"><span className={'grid h-10 w-10 place-items-center rounded-control ' + block.bg + ' ' + block.fg}><block.icon size={18} /></span><div><p className="text-sm text-ink-secondary">{block.label}</p><p className="mt-1 text-2xl font-semibold text-ink">{block.value}</p></div></div></Card>)}
          </div>

          <div className="mt-8">
            <h2 className="font-serif text-2xl text-ink">Applications by status</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(stats.applications.byStatus).map(([status, count]) => <Card key={status} className="p-4 text-center">
                <p className="text-sm capitalize text-ink-secondary">{status}</p>
                <p className="mt-1 text-xl font-semibold text-ink">{count}</p>
              </Card>)}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/admin/users"><Button variant="secondary">Manage users</Button></Link>
            <Link to="/admin/jobs"><Button variant="secondary">Manage jobs</Button></Link>
          </div>
        </>}
  </div>;
}
