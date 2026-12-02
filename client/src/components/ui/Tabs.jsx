export function Tabs({ items, value, onChange, label = 'Tabs' }) {
  return <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-border">
    {items.map((item) => <button key={item.value} role="tab" aria-selected={value === item.value} onClick={() => onChange(item.value)} className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${value === item.value ? 'border-accent font-medium text-accent' : 'border-transparent text-ink-secondary hover:text-ink'}`}>{item.label}</button>)}
  </div>;
}
