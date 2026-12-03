import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api.js';
import { useToast } from '../components/ui/Toast.jsx';
import { Badge, Button, Card, EmptyState, Modal, PageHeader, Skeleton, Table } from '../components/ui/index.js';

export default function EmployerDashboard() {
  const navigate = useNavigate();
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: companyData } = await api.get('/companies/mine');
      if (!companyData.company) {
        navigate('/employer/company', { replace: true, state: { returnTo: '/employer' } });
        return;
      }
      const { data } = await api.get('/jobs/mine/list');
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'We could not load your dashboard. Try again.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  const changeStatus = async (job) => {
    const status = job.status === 'open' ? 'closed' : 'open';
    try {
      await api.patch('/jobs/' + job._id + '/status', { status });
      toast(status === 'open' ? 'Job reopened.' : 'Job closed.');
      await loadJobs();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not update job status.', 'error');
    }
  };
  const deleteJob = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.delete('/jobs/' + pendingDelete._id);
      toast('Job deleted.');
      setPendingDelete(null);
      await loadJobs();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not delete this job.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'title', label: 'Job', render: (job) => <span className="font-medium text-ink">{job.title}</span> },
    { key: 'status', label: 'Status', render: (job) => <Badge tone={job.status}>{job.status}</Badge> },
    { key: 'applicantCount', label: 'Applicants', render: (job) => <Link to={'/employer/jobs/' + job._id + '/applicants'} className="font-medium text-accent hover:text-accent-hover">View applicants ({job.applicantCount || 0})</Link> },
    { key: 'deadline', label: 'Deadline', render: (job) => new Date(job.deadline).toLocaleDateString() },
    { key: 'actions', label: 'Actions', render: (job) => <div className="flex items-center gap-1">
      <Link to={'/employer/jobs/' + job._id + '/edit'} aria-label={'Edit ' + job.title} className="rounded-control p-2 text-ink-secondary hover:bg-page hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><Pencil size={16} /></Link>
      <button onClick={() => changeStatus(job)} className="rounded-control px-2 py-1 text-xs font-medium text-ink-secondary hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{job.status === 'open' ? 'Close' : 'Reopen'}</button>
      <button onClick={() => setPendingDelete(job)} aria-label={'Delete ' + job.title} className="rounded-control p-2 text-status-red-text hover:bg-status-red-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><Trash2 size={16} /></button>
    </div> }
  ];

  const openJobs = jobs.filter((job) => job.status === 'open').length;
  const totalApplicants = jobs.reduce((sum, job) => sum + (job.applicantCount || 0), 0);

  return <div>
    <PageHeader title="Employer dashboard" description="Manage your openings and keep track of applicant totals." action={<Button onClick={() => navigate('/employer/jobs/new')}><Plus size={16} />Post a job</Button>} />
    {loading ? <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /><Skeleton className="h-64 w-full sm:col-span-2" /></div>
      : error ? <EmptyState title="Dashboard unavailable" description={error} action={<Button variant="secondary" onClick={loadJobs}>Retry</Button>} />
        : <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-control bg-accent-tint text-accent"><BriefcaseBusiness size={18} /></span><div><p className="text-sm text-ink-secondary">Open jobs</p><p className="mt-1 text-2xl font-semibold text-ink">{openJobs}</p></div></div></Card>
            <Card className="p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-control bg-status-amber-bg text-status-amber-text"><BriefcaseBusiness size={18} /></span><div><p className="text-sm text-ink-secondary">Total applicants</p><p className="mt-1 text-2xl font-semibold text-ink">{totalApplicants}</p></div></div></Card>
          </div>
          <div className="mt-8 flex items-end justify-between gap-4"><div><h2 className="font-serif text-2xl text-ink">Your jobs</h2><p className="mt-1 text-sm text-ink-secondary">Edit, close, reopen, or remove an opening.</p></div><Link to="/employer/company" className="text-sm font-medium text-accent hover:text-accent-hover">Company profile</Link></div>
          <div className="mt-4"><Table columns={columns} rows={jobs} rowKey={(job) => job._id} empty="You have not posted any jobs yet." /></div>
        </>}
    <Modal open={Boolean(pendingDelete)} title="Delete this job?" onClose={() => !deleting && setPendingDelete(null)} onConfirm={deleteJob} confirmLabel="Delete job" danger busy={deleting}>
      {pendingDelete && <p>Delete “{pendingDelete.title}”? This action also removes its application records and cannot be undone.</p>}
    </Modal>
  </div>;
}
