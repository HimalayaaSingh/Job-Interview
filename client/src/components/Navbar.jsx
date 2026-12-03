import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Bell, Menu, X, ChevronDown, LogOut, LayoutDashboard, User as UserIcon, Users, Briefcase } from 'lucide-react';
import { useAuth, dashboardPath } from '../context/AuthContext.jsx';
import { Avatar, Button } from './ui/index.js';
import { api } from '../services/api.js';

const navClass = ({ isActive }) => 'rounded-control px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ' + (isActive ? 'text-accent' : 'text-ink-secondary hover:text-ink');
function relative(date) { const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000)); if (seconds < 60) return 'Just now'; if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago'; if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago'; if (seconds < 604800) return Math.floor(seconds / 86400) + 'd ago'; return new Date(date).toLocaleDateString(); }

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false); const [userOpen, setUserOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false); const [notifications, setNotifications] = useState([]); const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate(); const location = useLocation();
  const roleLabel = user?.role ? user.role[0].toUpperCase() + user.role.slice(1) : '';
  const leave = () => { logout(); setMobileOpen(false); setUserOpen(false); navigate('/'); };
  const refreshNotifications = useCallback(async () => {
    if (!user) { setUnreadCount(0); setNotifications([]); return; }
    try { const { data } = await api.get('/notifications'); setUnreadCount(data.unreadCount || 0); setNotifications((data.notifications || []).slice(0, 10)); } catch { /* Notification page provides retry when needed. */ }
  }, [user?.id]);
  useEffect(() => { refreshNotifications(); }, [refreshNotifications, location.pathname]);
  useEffect(() => { if (!user) return undefined; const timer = window.setInterval(refreshNotifications, 60000); return () => window.clearInterval(timer); }, [user?.id, refreshNotifications]);
  const markAll = async () => { try { await api.patch('/notifications/read-all'); setUnreadCount(0); setNotifications((all) => all.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() }))); } catch { /* The notifications page can retry. */ } };
  const openNotification = async (item) => { if (!item.readAt) { try { await api.patch('/notifications/' + item._id + '/read'); setUnreadCount((count) => Math.max(0, count - 1)); setNotifications((all) => all.map((entry) => entry._id === item._id ? { ...entry, readAt: new Date().toISOString() } : entry)); } catch { /* Continue to the notification target. */ } } setNotificationsOpen(false); navigate(item.link || '/notifications'); };
  return <header className="sticky top-0 z-40 border-b border-border bg-page">
    <div className="mx-auto flex min-h-16 max-w-content items-center justify-between px-4 sm:px-6 lg:px-8">
      <Link to="/" className="flex items-center gap-2 rounded-control text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Workboard home"><span className="grid h-8 w-8 place-items-center rounded-control bg-accent text-white"><BriefcaseBusiness size={17} /></span><span className="text-base font-semibold tracking-tight">workboard</span></Link>
      <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
        <NavLink className={navClass} to="/jobs">Jobs</NavLink>
        {!user ? <><NavLink className={navClass} to="/login">Login</NavLink><Button onClick={() => navigate('/register')}>Register</Button></> : <>
          <NavLink className={navClass} to={dashboardPath(user.role)}><span className="inline-flex items-center gap-2"><LayoutDashboard size={16} />{roleLabel} dashboard</span></NavLink>
          <div className="relative"><button onClick={() => setNotificationsOpen((open) => !open)} className="relative rounded-control p-2 text-ink-secondary hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label={'Notifications, ' + unreadCount + ' unread'} aria-expanded={notificationsOpen}><Bell size={18} />{unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-control bg-status-red-text px-1 text-center text-[10px] font-semibold text-white">{unreadCount > 99 ? '99+' : unreadCount}</span>}</button>
            {notificationsOpen && <div className="absolute right-0 top-full mt-2 w-80 rounded-card border border-border bg-white p-2 shadow-floating"><div className="flex items-center justify-between border-b border-border px-2 pb-2"><span className="text-sm font-semibold">Notifications</span><button onClick={markAll} disabled={!unreadCount} className="text-xs font-medium text-accent disabled:text-ink-muted">Mark all as read</button></div><div className="max-h-80 overflow-y-auto">{notifications.length ? notifications.map((item) => <button key={item._id} onClick={() => openNotification(item)} className="flex w-full gap-2 rounded-control px-2 py-3 text-left hover:bg-page"><span className={'mt-1.5 h-2 w-2 shrink-0 rounded-full ' + (item.readAt ? 'bg-transparent' : 'bg-accent')} /><span className="min-w-0"><span className="block text-xs text-ink">{item.message}</span><time className="mt-1 block text-[11px] text-ink-muted" dateTime={item.createdAt}>{relative(item.createdAt)}</time></span></button>) : <p className="px-2 py-5 text-center text-sm text-ink-muted">No notifications yet.</p>}</div><Link to="/notifications" onClick={() => setNotificationsOpen(false)} className="block border-t border-border px-2 pt-2 text-center text-sm font-medium text-accent">View all</Link></div>}</div>
          <div className="relative"><button onClick={() => setUserOpen((open) => !open)} className="flex items-center gap-2 rounded-control p-1.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-expanded={userOpen}><Avatar name={user.name} className="h-8 w-8" /><span className="max-w-32 truncate text-sm font-medium">{user.name}</span><ChevronDown size={15} /></button>
            {userOpen && <div className="absolute right-0 top-full mt-2 w-44 rounded-card border border-border bg-white p-1 shadow-floating"><Link to={dashboardPath(user.role)} onClick={() => setUserOpen(false)} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><LayoutDashboard size={16} />Dashboard</Link>{user.role === 'candidate' && <Link to="/candidate/profile" onClick={() => setUserOpen(false)} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><UserIcon size={16} />Profile</Link>}{user.role === 'admin' && <><Link to="/admin/users" onClick={() => setUserOpen(false)} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><Users size={16} />Users</Link><Link to="/admin/jobs" onClick={() => setUserOpen(false)} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><Briefcase size={16} />Jobs</Link></>}<button onClick={leave} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><LogOut size={16} />Log out</button></div>}
          </div>
        </>}
      </nav>
      <button className="rounded-control p-2 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
    </div>
    {mobileOpen && <nav className="border-t border-border bg-page px-4 py-3 md:hidden" aria-label="Mobile navigation"><div className="flex flex-col gap-1">
      <NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/jobs">Jobs</NavLink>
      {!user ? <><NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/login">Login</NavLink><Button className="mt-1 w-full" onClick={() => { setMobileOpen(false); navigate('/register'); }}>Register</Button></> : <>
        <div className="flex items-center gap-3 border-b border-border pb-3"><Avatar name={user.name} /><div><p className="text-sm font-medium">{user.name}</p><p className="text-xs text-ink-secondary">{roleLabel}</p></div></div>
        <NavLink onClick={() => setMobileOpen(false)} className={navClass} to={dashboardPath(user.role)}>{roleLabel} dashboard</NavLink>
        {user.role === 'candidate' && <NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/candidate/profile"><span className="inline-flex items-center gap-2"><UserIcon size={16} />Profile</span></NavLink>}
        {user.role === 'admin' && <><NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/admin/users"><span className="inline-flex items-center gap-2"><Users size={16} />Users</span></NavLink><NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/admin/jobs"><span className="inline-flex items-center gap-2"><Briefcase size={16} />Jobs</span></NavLink></>}
        <NavLink onClick={() => setMobileOpen(false)} className={navClass} to="/notifications"><span className="inline-flex items-center gap-2"><Bell size={16} />Notifications{unreadCount ? ' (' + unreadCount + ')' : ''}</span></NavLink>
        <button onClick={leave} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-secondary hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><LogOut size={16} />Log out</button>
      </>}
    </div></nav>}
  </header>;
}
