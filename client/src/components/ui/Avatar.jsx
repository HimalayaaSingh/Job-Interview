export function Avatar({ name = '', className = '' }) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return <span aria-label={`${name || 'Company'} initial`} className={`inline-grid h-10 w-10 shrink-0 place-items-center rounded-control bg-accent-tint text-sm font-semibold text-accent ${className}`}>{initial}</span>;
}
