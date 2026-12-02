import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Bell, Menu, X, ChevronDown, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth, dashboardPath } from '../context/AuthContext.jsx';
import { Avatar, Button } from './ui/index.js';

const navClass = ({ isActive }) => `rounded-control px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${isActive ? 'text-accent' : 'text-ink-secondary hover:text-ink'}`;

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const navigate = useNavigate();
  const roleLabel = user?.role ? user.role[0].toUpperCase() + user.role.slice(1) : '';
  const leave = () => { logout(); setMobileOpen(false); setUserOpen(false); navigate('/'); };
  return <header className="sticky top-0 z-40 border-b border-border bg-page">
    <div className="mx-auto flex min-h-16 max-w-content items-center justify-between px-4 sm:px-6 lg:px-8">
      <Link to="/" className="flex items-center gap-2 rounded-control text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Workboard home"><span className="grid h-8 w-8 place-items-center rounded-control bg-accent text-white"><BriefcaseBusiness size={17} /></span><span className="text-base font-semibold tracking-tight">workboard</span></Link>
      <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
        {!user ? <><NavLink className={navClass} to="/#openings">Jobs</NavLink><NavLink className={navClass} to="/login">Login</NavLink><Button onClick={() => navigate('/register')}>Register</Button></> : <>
          <NavLink className={navClass} to={dashboardPath(user.role)}><span className="inline-flex items-center gap-2"><LayoutDashboard size={16} />{roleLabel} dashboard</span></NavLink>
          <button className="relative rounded-control p-2 text-ink-secondary hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Notifications (coming soon)" title="Notifications"><Bell size={18} /><span className="sr-only">Notifications placeholder</span></button>
          <div className="relative"><button onClick={() => setUserOpen((open) => !open)} className="flex items-center gap-2 rounded-control p-1.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-expanded={userOpen}><Avatar name={user.name} className="h-8 w-8" /><span className="max-w-32 truncate text-sm font-medium">{user.name}</span><ChevronDown size={15} /></button>
            {userOpen && <div className="absolute right-0 top-full mt-2 w-44 rounded-card border border-border bg-white p-1 shadow-floating"><button onClick={leave} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><LogOut size={16} />Log out</button></div>}
          </div>
        </>}
      </nav>
      <button className="rounded-control p-2 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
    </div>
    {mobileOpen && <nav className="border-t border-border bg-page px-4 py-3 md:hidden" aria-label="Mobile navigation">
      {!user ? <div className="flex flex-col gap-1"><NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/#openings">Jobs</NavLink><NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/login">Login</NavLink><Button className="mt-1 w-full" onClick={() => { setMobileOpen(false); navigate('/register'); }}>Register</Button></div> : <div className="space-y-2"><div className="flex items-center gap-3 border-b border-border pb-3"><Avatar name={user.name} /><div><p className="text-sm font-medium">{user.name}</p><p className="text-xs text-ink-secondary">{roleLabel}</p></div></div><NavLink onClick={() => setMobileOpen(false)} className={navClass} to={dashboardPath(user.role)}>{roleLabel} dashboard</NavLink><div className="flex items-center gap-2 px-3 py-2 text-sm text-ink-muted"><Bell size={16} />Notifications coming soon</div><button onClick={leave} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><LogOut size={16} />Log out</button></div>}
    </nav>}
  </header>;
}
