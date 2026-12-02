export function PageHeader({ title, description, action }) {
  return <header className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end"><div><h1 className="font-serif text-4xl leading-tight text-ink">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-secondary">{description}</p>}</div>{action && <div className="shrink-0">{action}</div>}</header>;
}
