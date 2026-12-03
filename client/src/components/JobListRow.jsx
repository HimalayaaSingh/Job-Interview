import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Avatar, Badge } from './ui/index.js';

function closingDays(deadline) {
  return Math.max(0, Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000));
}

function displayWorkMode(workMode) {
  return { remote: 'Remote', onsite: 'On-site', hybrid: 'Hybrid' }[workMode?.toLowerCase()] || workMode || '';
}

export function JobListRow({ job }) {
  const company = job.companyId?.name || job.company?.name || 'Company';
  const location = job.location || 'Location not specified';
  const workMode = displayWorkMode(job.workMode);
  const showWorkMode = workMode && !/remote/i.test(location);
  const days = closingDays(job.deadline);
  const skills = job.skills || [];

  return <article className="flex flex-col gap-3 border-b border-border py-5 first:border-t lg:flex-row lg:items-start lg:justify-between lg:gap-6">
    <div className="flex min-w-0 gap-3">
      <Avatar name={company} />
      <div className="min-w-0">
        <h2 className="font-medium text-ink"><Link to={'/jobs/' + job._id} className="rounded-sm hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{job.title}</Link></h2>
        <p className="mt-1 text-sm text-ink-secondary">{[company, location, showWorkMode ? workMode : ''].filter(Boolean).join(' · ')}</p>
        {skills.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{skills.slice(0, 3).map((skill) => <span key={skill} className="rounded-control bg-status-gray-bg px-2 py-1 text-xs text-status-gray-text">{skill}</span>)}{skills.length > 3 && <span className="px-1 py-1 text-xs text-ink-muted">+{skills.length - 3}</span>}</div>}
      </div>
    </div>
    <div className="grid shrink-0 grid-cols-1 gap-2 pl-[52px] lg:grid-cols-[5rem_8rem_8rem_4rem] lg:items-center lg:gap-3 lg:pl-0">
      <Badge className="w-full justify-center">{job.type || 'job'}</Badge>
      <span className="w-full truncate text-sm text-ink-secondary">{job.salary || 'Not listed'}</span>
      <span className={'w-full whitespace-nowrap rounded-control px-2 py-1 text-xs ' + (days < 3 ? 'bg-status-red-bg text-status-red-text' : 'text-ink-muted')}>Closes in {days} {days === 1 ? 'day' : 'days'}</span>
      <Link to={'/jobs/' + job._id} aria-label={'View ' + job.title} className="inline-flex w-full items-center gap-1 text-xs font-medium text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Details<ArrowUpRight size={14} /></Link>
    </div>
  </article>;
}
