import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Filter, Search, X } from 'lucide-react';
import { api } from '../services/api.js';
import { Button, EmptyState, Input, PageHeader, Pagination, Select, Skeleton } from '../components/ui/index.js';
import { JobListRow } from '../components/JobListRow.jsx';

const filterNames = ['type', 'workMode', 'location', 'experience', 'skills'];
function readFilters(params) {
  return Object.fromEntries(filterNames.map((key) => [key, params.get(key) || '']));
}
function queryParams(filters, q) {
  const next = new URLSearchParams();
  if (q.trim()) next.set('q', q.trim());
  for (const key of filterNames) if (filters[key]?.trim()) next.set(key, filters[key].trim());
  return next;
}
function FilterSelect({ id, label, value, onChange, children }) {
  return <div className="relative">
    <Select id={id} label={label} value={value} onChange={onChange} className="appearance-none pr-9">{children}</Select>
    <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-10 text-ink-muted" />
  </div>;
}
function FilterFields({ filters, setFilters }) {
  const set = (field, value) => setFilters((current) => ({ ...current, [field]: value }));
  return <div className="space-y-4">
    <FilterSelect id="filter-type" label="Type" value={filters.type} onChange={(event) => set('type', event.target.value)}><option value="">All types</option><option value="job">Job</option><option value="internship">Internship</option></FilterSelect>
    <FilterSelect id="filter-work-mode" label="Work mode" value={filters.workMode} onChange={(event) => set('workMode', event.target.value)}><option value="">Any work mode</option><option value="remote">Remote</option><option value="onsite">On-site</option><option value="hybrid">Hybrid</option></FilterSelect>
    <Input id="filter-location" label="Location" placeholder="City or region" value={filters.location} onChange={(event) => set('location', event.target.value)} />
    <Input id="filter-experience" label="Experience" placeholder="e.g. Fresher, 0–2 years" value={filters.experience} onChange={(event) => set('experience', event.target.value)} />
    <Input id="filter-skills" label="Skills" hint="Separate skills with commas." placeholder="e.g. React, SQL" value={filters.skills} onChange={(event) => set('skills', event.target.value)} />
  </div>;
}

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(() => readFilters(params));
  const [keyword, setKeyword] = useState(params.get('q') || '');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [result, setResult] = useState({ jobs: [], page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setFilters(readFilters(params));
    setKeyword(params.get('q') || '');
  }, [params]);

  const requestParams = useMemo(() => Object.fromEntries(params.entries()), [params]);
  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/jobs', { params: requestParams });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'We could not load jobs. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [requestParams]);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  const applyFilters = () => {
    const next = queryParams(filters, keyword);
    setParams(next);
    setMobileFiltersOpen(false);
  };
  const clearFilters = () => {
    setFilters(readFilters(new URLSearchParams()));
    setKeyword('');
    setParams({});
    setMobileFiltersOpen(false);
  };
  const changePage = (page) => {
    const next = new URLSearchParams(params);
    if (page > 1) next.set('page', String(page));
    else next.delete('page');
    setParams(next);
  };

  return <div>
    <PageHeader title="Find your next role" description="Browse open jobs and internships from teams hiring across India." />
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-card border border-border bg-white p-4">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-medium text-ink">Filters</h2><button onClick={clearFilters} className="text-xs font-medium text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Clear</button></div>
          <FilterFields filters={filters} setFilters={setFilters} />
          <Button className="mt-5 w-full" onClick={applyFilters}>Apply filters</Button>
        </div>
      </aside>
      <section className="min-w-0">
        <form onSubmit={(event) => { event.preventDefault(); applyFilters(); }} className="flex items-end gap-2">
          <div className="min-w-0 flex-1"><Input id="job-search" label="Search jobs" placeholder="Role, skill, or company" value={keyword} onChange={(event) => setKeyword(event.target.value)} /></div>
          <Button type="submit" className="shrink-0"><Search size={16} /><span className="hidden sm:inline">Search</span></Button>
        </form>
        <div className="mt-5 flex items-center justify-between gap-3 border-b border-border pb-3">
          <p className="text-sm text-ink-secondary">{loading ? 'Loading jobs…' : result.total + (result.total === 1 ? ' result' : ' results')}</p>
          <Button variant="secondary" className="lg:hidden" onClick={() => setMobileFiltersOpen(true)}><Filter size={16} />Filters</Button>
        </div>
        {loading ? <div className="mt-2 divide-y divide-border">{[1, 2, 3, 4].map((item) => <div key={item} className="flex gap-3 py-5"><Skeleton className="h-10 w-10" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-1/3" /></div></div>)}</div>
          : error ? <EmptyState title="Jobs could not be loaded" description={error} action={<Button variant="secondary" onClick={loadJobs}>Retry</Button>} />
            : result.jobs.length ? <><div>{result.jobs.map((job) => <JobListRow key={job._id} job={job} />)}</div><Pagination page={result.page} pages={result.pages} onChange={changePage} /></>
              : <EmptyState title="No jobs match these filters" description="Try clearing a filter or changing your search to see more opportunities." action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>} />}
      </section>
    </div>
    {mobileFiltersOpen && <div className="fixed inset-0 z-50 flex items-end bg-ink/35 lg:hidden" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setMobileFiltersOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="mobile-filter-title" className="max-h-[85vh] w-full overflow-y-auto rounded-t-card border border-border bg-white p-5 shadow-floating">
        <div className="mb-5 flex items-center justify-between"><h2 id="mobile-filter-title" className="text-lg font-semibold text-ink">Filters</h2><button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters" className="rounded-control p-1 text-ink-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><X size={19} /></button></div>
        <FilterFields filters={filters} setFilters={setFilters} />
        <div className="mt-5 grid grid-cols-2 gap-2"><Button variant="secondary" onClick={clearFilters}>Clear</Button><Button onClick={applyFilters}>Show results</Button></div>
      </section>
    </div>}
  </div>;
}
