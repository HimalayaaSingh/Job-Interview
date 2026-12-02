import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button.jsx';
export function Pagination({ page, pages, onChange }) {
  if (!pages || pages < 2) return null;
  return <nav className="flex items-center justify-between border-t border-border py-4" aria-label="Pagination">
    <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} />Previous</Button>
    <span className="text-sm text-ink-secondary">Page {page} of {pages}</span>
    <Button variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next<ChevronRight size={16} /></Button>
  </nav>;
}
