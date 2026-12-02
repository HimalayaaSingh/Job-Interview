import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { api } from '../services/api.js';
import { Avatar, Badge, Button, EmptyState, Input, Skeleton } from '../components/ui/index.js';

function JobRow({ job }) {
  const company = job.companyId?.name || job.company?.name || 'Company';
  const skills = job.skills || [];
  return <article className="flex flex-col gap-3 border-b border-border py-5 first:border-t sm:flex-row sm:items-start sm:justify-between sm:gap-6">
    <div className="flex min-w-0 gap-3"><Avatar name={company} /><div className="min-w-0"><h3 className="font-medium text-ink">{job.title}</h3><p className="mt-1 text-sm text-ink-secondary">{company} · {job.location || 'Location not specified'} · {job.workMode || 'Work mode not specified'}</p>{skills.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{skills.slice(0, 3).map((skill) => <span key={skill} className="rounded-control bg-[#F0F1F0] px-2 py-1 text-xs text-ink-secondary">{skill}</span>)}{skills.length > 3 && <span className="px-1 py-1 text-xs text-ink-muted">+{skills.length - 3}</span>}</div>}</div></div>
    <div className="flex shrink-0 items-center gap-3 pl-[52px] sm:flex-col sm:items-end sm:gap-2 sm:pl-0"><Badge>{job.type || 'job'}</Badge>{job.salary && <span className="text-sm text-ink-secondary">{job.salary}</span>}<Link to={`/jobs/${job._id || job.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Details<ArrowUpRight size={14} /></Link></div>
  </article>;
}

export default function Home() {
  const [searchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadJobs = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/jobs', { params: { page: 1, limit: 5 } });
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.response?.status === 404
        ? 'The public jobs endpoint is not available yet. Latest openings will load here when Phase 3 adds GET /api/jobs.'
        : err.response?.data?.message || 'We could not load the latest openings. Check your connection and try again.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadJobs(); }, [loadJobs]);
  const search = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.size ? `?${params}` : ''}`);
  };
  const chipSearch = (query) => navigate(`/jobs?${new URLSearchParams(query)}`);

  return <div>
    <section className="min-w-0 pb-6 pt-1 md:pb-8 md:pt-4">
      <div className="min-w-0">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-accent">Workboard · Jobs & internships</p>
        <h1 className="max-w-[18ch] font-serif text-[clamp(2.75rem,7vw,4.25rem)] leading-[1.02] tracking-tight text-ink">Find work that fits your next step.</h1>
        <p className="mt-3 max-w-[48ch] text-base leading-7 text-ink-secondary">Explore early-career roles from teams hiring across India.</p>
      </div>
      <form onSubmit={search} className="mt-4 w-full max-w-[720px] rounded-card border border-border bg-white p-4">
        <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto] md:items-end"><Input className="min-w-0" id="home-keyword" label="Keyword" placeholder="Role, skill, or company" value={keyword} onChange={(e) => setKeyword(e.target.value)} /><Input className="min-w-0" id="home-location" label="Location" placeholder="City or remote" value={location} onChange={(e) => setLocation(e.target.value)} /><Button type="submit" className="w-full whitespace-nowrap md:w-auto"><Search size={16} />Search jobs</Button></div>
      </form>
    </section>
    <section aria-label="Quick filters" className="flex flex-wrap items-center gap-2 border-y border-border py-4"><span className="mr-1 text-xs font-medium text-ink-muted">Quick filters</span><button onClick={() => chipSearch({ type: 'internship' })} className="rounded-control border border-border bg-white px-3 py-1.5 text-sm text-ink-secondary hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Internships</button><button onClick={() => chipSearch({ workMode: 'remote' })} className="rounded-control border border-border bg-white px-3 py-1.5 text-sm text-ink-secondary hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Remote</button><button onClick={() => chipSearch({ experience: 'Fresher' })} className="rounded-control border border-border bg-white px-3 py-1.5 text-sm text-ink-secondary hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Fresher</button></section>
    <section id="openings" className="py-9"><div className="mb-1 flex items-end justify-between gap-4"><div><p className="text-xs font-medium uppercase tracking-wider text-ink-muted">Browse opportunities</p><h2 className="mt-1 font-serif text-3xl text-ink">Latest openings</h2></div><Link to="/jobs" className="hidden items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:inline-flex">All jobs<ArrowUpRight size={16} /></Link></div>
      {loading ? <div className="mt-5 space-y-5">{[1, 2, 3].map((item) => <div key={item} className="flex gap-3 border-b border-border py-5"><Skeleton className="h-10 w-10" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-1/3" /><Skeleton className="h-4 w-2/3" /></div></div>)}</div> : error ? <EmptyState title="Openings are not available yet" description={error} action={<Button variant="secondary" onClick={loadJobs}>Try again</Button>} /> : jobs.length ? <div className="mt-3">{jobs.map((job) => <JobRow key={job._id || job.id} job={job} />)}</div> : <EmptyState title="No openings to show" description="There are no published jobs to display right now. Check back soon or explore the full job list." action={<Button variant="secondary" onClick={() => navigate('/jobs')}>Browse jobs</Button>} />}
      <Link to="/jobs" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:hidden">Browse all jobs<ArrowUpRight size={16} /></Link>
    </section>
  </div>;
}
