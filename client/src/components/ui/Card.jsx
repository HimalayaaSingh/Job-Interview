export function Card({ children, className = '', ...props }) {
  return <section className={`rounded-card border border-border bg-surface ${className}`} {...props}>{children}</section>;
}
