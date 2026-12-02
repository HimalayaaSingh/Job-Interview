import { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button.jsx';

export function Modal({ open, title, children, onClose, onConfirm, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false, busy = false }) {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/35 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-full max-w-md rounded-card border border-border bg-white p-5 shadow-floating">
      <div className="mb-4 flex items-center justify-between"><h2 id="modal-title" className="text-lg font-semibold">{title}</h2><button onClick={onClose} aria-label="Close dialog" className="rounded-control p-1 text-ink-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><X size={18} /></button></div>
      <div className="text-sm leading-6 text-ink-secondary">{children}</div>
      {onConfirm && <div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>{cancelLabel}</Button><Button variant={danger ? 'danger' : 'primary'} loading={busy} onClick={onConfirm}>{confirmLabel}</Button></div>}
    </div>
  </div>;
}
