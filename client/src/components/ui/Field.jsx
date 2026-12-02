import { forwardRef } from 'react';

const base = 'block w-full rounded-control border border-border bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';

function FieldShell({ id, label, error, children, hint }) {
  return <div className="space-y-1.5">
    {label && <label htmlFor={id} className="block text-sm font-medium text-ink">{label}</label>}
    {children}
    {error && <p className="text-xs text-status-red-text" role="alert">{error}</p>}
    {!error && hint && <p className="text-xs text-ink-muted">{hint}</p>}
  </div>;
}

export const Input = forwardRef(function Input({ id, label, error, hint, className = '', ...props }, ref) {
  return <FieldShell id={id} label={label} error={error} hint={hint}><input ref={ref} id={id} className={`${base} ${error ? 'border-status-red-text' : ''} ${className}`} aria-invalid={Boolean(error)} {...props} /></FieldShell>;
});

export const Textarea = forwardRef(function Textarea({ id, label, error, hint, className = '', ...props }, ref) {
  return <FieldShell id={id} label={label} error={error} hint={hint}><textarea ref={ref} id={id} className={`${base} min-h-28 resize-y ${error ? 'border-status-red-text' : ''} ${className}`} aria-invalid={Boolean(error)} {...props} /></FieldShell>;
});

export const Select = forwardRef(function Select({ id, label, error, hint, className = '', children, ...props }, ref) {
  return <FieldShell id={id} label={label} error={error} hint={hint}><select ref={ref} id={id} className={`${base} ${error ? 'border-status-red-text' : ''} ${className}`} aria-invalid={Boolean(error)} {...props}>{children}</select></FieldShell>;
});
