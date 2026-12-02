import { Link } from 'react-router-dom';
import { BriefcaseBusiness } from 'lucide-react';
export function AuthLayout({ children }) {
  return <div className="mx-auto grid min-h-[68vh] max-w-4xl overflow-hidden rounded-card border border-border bg-white md:grid-cols-2">
    <div className="flex items-center justify-center p-5 py-10 sm:p-10"><div className="w-full max-w-sm">{children}</div></div>
    <aside className="hidden flex-col justify-between border-l border-border bg-page p-10 md:flex"><Link to="/" className="flex w-fit items-center gap-2 font-semibold text-ink"><span className="grid h-8 w-8 place-items-center rounded-control bg-accent text-white"><BriefcaseBusiness size={17} /></span>workboard</Link><p className="max-w-[20ch] font-serif text-3xl leading-tight text-ink">A clearer place to find your next opportunity.</p><span className="text-xs text-ink-muted">Jobs and internships · Workboard</span></aside>
  </div>;
}
