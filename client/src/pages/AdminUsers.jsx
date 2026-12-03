import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Pagination, Select, Skeleton, Table } from '../components/ui/index.js';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pendingToggle, setPendingToggle] = useState(null);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (roleFilter) params.set('role', roleFilter);
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', page);
      params.set('limit', 20);
      const { data } = await api.get('/admin/users?' + params.toString());
      setUsers(data.users || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, page]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };
  const handleRole = (e) => { setRoleFilter(e.target.value); setPage(1); };
  const handleStatus = (e) => { setStatusFilter(e.target.value); setPage(1); };

  const confirmToggle = async () => {
    if (!pendingToggle) return;
    setToggling(true);
    try {
      await api.patch('/admin/users/' + pendingToggle._id + '/active', { isActive: !pendingToggle.isActive });
      toast(pendingToggle.isActive ? 'User deactivated.' : 'User activated.');
      setPendingToggle(null);
      await load();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not update user.', 'error');
    } finally {
      setToggling(false);
    }
  };

  const roleTone = (role) => ({ admin: 'shortlisted', employer: 'interview', candidate: 'applied' }[role] || 'default');
  const isOwnRow = (u) => String(u._id) === String(me?._id);
  const isAdminRow = (u) => u.role === 'admin';

  const columns = [
    { key: 'name', label: 'Name', render: (u) => <span className="font-medium text-ink">{u.name}</span> },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (u) => <Badge tone={roleTone(u.role)}>{u.role}</Badge> },
    { key: 'isActive', label: 'Status', render: (u) => <Badge tone={u.isActive ? 'open' : 'rejected'}>{u.isActive ? 'Active' : 'Inactive'}</Badge> },
    { key: 'createdAt', label: 'Joined', render: (u) => new Date(u.createdAt).toLocaleDateString() },
    { key: 'actions', label: '', render: (u) => {
      if (isOwnRow(u) || isAdminRow(u)) return null;
      return <Button variant={u.isActive ? 'danger' : 'secondary'} className="text-xs" onClick={() => setPendingToggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</Button>;
    }}
  ];

  return <div>
    <PageHeader title="Users" description={'Manage all platform accounts. ' + total + ' total.'} />
    <Card className="mb-4 flex flex-wrap items-end gap-3 p-4">
      <div className="min-w-[180px] flex-1"><Input placeholder="Search name or email…" value={search} onChange={handleSearch} /></div>
      <div className="w-36"><Select value={roleFilter} onChange={handleRole}><option value="">All roles</option><option value="candidate">Candidate</option><option value="employer">Employer</option><option value="admin">Admin</option></Select></div>
      <div className="w-36"><Select value={statusFilter} onChange={handleStatus}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></Select></div>
    </Card>
    {loading ? <div className="space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-64 w-full" /></div>
      : error ? <EmptyState title="Could not load users" description={error} action={<Button variant="secondary" onClick={load}>Retry</Button>} />
        : <><Table columns={columns} rows={users} rowKey={(u) => u._id} empty="No users match your filters." />
          <Pagination page={page} pages={pages} onChange={setPage} /></>}
    <Modal open={Boolean(pendingToggle)} title={pendingToggle?.isActive ? 'Deactivate user?' : 'Activate user?'} onClose={() => !toggling && setPendingToggle(null)} onConfirm={confirmToggle} confirmLabel={pendingToggle?.isActive ? 'Deactivate' : 'Activate'} danger={pendingToggle?.isActive} busy={toggling}>
      {pendingToggle && <p>{pendingToggle.isActive ? `Deactivate "${pendingToggle.name}"? They will be signed out and unable to log in until reactivated.` : `Reactivate "${pendingToggle.name}"? They will be able to log in again.`}</p>}
    </Modal>
  </div>;
}
