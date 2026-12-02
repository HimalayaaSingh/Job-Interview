export function EmptyState({ title, description, action }) {
  return <div className="border-y border-border py-10 text-left"><h3 className="text-base font-medium text-ink">{title}</h3><p className="mt-1 max-w-xl text-sm leading-6 text-ink-secondary">{description}</p>{action && <div className="mt-4">{action}</div>}</div>;
}
