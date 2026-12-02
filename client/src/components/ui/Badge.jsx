const styles = {
  applied: 'bg-status-gray-bg text-status-gray-text', shortlisted: 'bg-status-green-bg text-status-green-text',
  interview: 'bg-status-amber-bg text-status-amber-text', rejected: 'bg-status-red-bg text-status-red-text',
  open: 'bg-status-green-bg text-status-green-text', closed: 'bg-status-gray-bg text-status-gray-text',
  default: 'bg-page text-ink-secondary'
};
export function Badge({ tone = 'default', children, className = '' }) {
  return <span className={`inline-flex items-center rounded-control px-2 py-1 text-xs font-medium capitalize ${styles[tone] || styles.default} ${className}`}>{children}</span>;
}
