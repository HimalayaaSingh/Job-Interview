import { LoaderCircle } from 'lucide-react';

const variants = {
  primary: 'bg-accent text-white border-accent hover:bg-accent-hover hover:border-accent-hover',
  secondary: 'bg-white text-ink border-border hover:bg-page',
  ghost: 'bg-transparent text-ink-secondary border-transparent hover:bg-page hover:text-ink',
  danger: 'bg-status-red-bg text-status-red-text border-status-red-bg hover:bg-[#f1d9d5]'
};

export function Button({ variant = 'primary', loading = false, disabled, className = '', children, type = 'button', ...props }) {
  return <button type={type} disabled={disabled || loading} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-control border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${variants[variant]} ${className}`} {...props}>
    {loading && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}{children}
  </button>;
}
