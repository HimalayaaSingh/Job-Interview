import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader, EmptyState } from '../components/ui/index.js';
export default function DashboardPlaceholder() {
  const { user } = useAuth();
  const label = user?.role ? user.role[0].toUpperCase() + user.role.slice(1) : 'Account';
  return <><PageHeader title={`${label} dashboard`} description={`Signed in as ${user?.name || ''}.`} /><EmptyState title="Your workspace is ready" description="Dashboard tools will be added in the next phase." /></>;
}
