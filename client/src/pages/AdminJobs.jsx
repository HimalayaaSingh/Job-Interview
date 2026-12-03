import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useToast } from '../components/ui/Toast.jsx';
import { Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Pagination, Skeleton, Table } from '../components/ui/index.js';

export default function AdminJobs() {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      params.set('page', page);
      params.set('limit', 20);
      const { data } = await api.get('/admin/jobs?' + params.toString());
      setJobs(data.jobs || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load jobs.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.delete('/admin/jobs/' + pendingDelete._id);
      toast('Job and its applications deleted.');
      setPendingDelete(null);
      await load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not delete job.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'title', label: 'Title', render: (j) => <span className="font-medium text-ink">{j.title}</span> },
    { key: 'company', label: 'Company', render: (j) => j.companyId?.name || 'Unknown' },
    { key: 'type', label: 'Type', render: (j) => <span className="capitalize">{j.type}</span> },
    { key: 'status', label: 'Status', render: (j) => <Badge tone={j.status}>{j.status}</Badge> },
    { key: 'applicants', label: 'Applicants', render: (j) => j.applicantCount || 0 },
    { key: 'deadline', label: 'Deadline', render: (j) => new Date(j.deadline).toLocaleDateString() },
    { key: 'actions', label: '', render: (j) => <Button variant="danger" className="text-xs" onClick={() => setPendingDelete(j)}>Delete</Button> }
  ];

  return <div>
    <PageHeader title="Jobs" description={'All platform job listings. ' + total + ' total.'} />
    <Card className="mb-4 p-4">
      <Input placeholder="Search by title…" value={search} onChange={handleSearch} />
    </Card>
    {loading ? <div className="space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-64 w-full" /></div>
      : error ? <EmptyState title="Could not load jobs" description={error} action={<Button variant="secondary" onClick={load}>Retry</Button>} />
        : <><Table columns={columns} rows={jobs} rowKey={(j) => j._id} empty="No jobs match your search." />
          <Pagination page={page} pages={pages} onChange={setPage} /></>}
    <Modal open={Boolean(pendingDelete)} title="Delete this job?" onClose={() => !deleting && setPendingDelete(null)} onConfirm={confirmDelete} confirmLabel="Delete job" danger busy={deleting}>
      {pendingDelete && <p>Delete "{pendingDelete.title}"? This will also permanently delete all applications for this job. This action cannot be undone.</p>}
    </Modal>
  </div>;
}
