import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, NavLink, useNavigate, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, CalendarDays, BookOpen, Megaphone,
  UserCheck, ClipboardList, Building2, CreditCard, User,
  LogOut, Menu, X, Flame, ChevronRight, Bell, Search,
  ExternalLink, ShieldCheck, Heart, XCircle, Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ui/ThemeToggle';
import { mockEvents, mockSermons, mockAnnouncements } from '../services/mock/mockData';

/* ── Navigation ───────────────────────────────────────────────────────────── */

// Member area — available to every signed-in user (workers are members too)
const memberNavGroup = {
  label: 'My Church',
  items: [
    { icon: Building2, label: 'Departments', path: '/dashboard/my/departments' },
    { icon: CalendarDays, label: 'Events', path: '/dashboard/my/events' },
    { icon: BookOpen, label: 'Sermons', path: '/dashboard/my/sermons' },
    { icon: Heart, label: 'My Giving', path: '/dashboard/my/giving' },
    { icon: Flame, label: 'Prayer Requests', path: '/dashboard/my/prayer-requests' },
    { icon: Megaphone, label: 'Announcements', path: '/dashboard/my/announcements' },
  ],
};

// Worker-and-above groups (unchanged behaviour)
const staffNavGroups = [
  {
    label: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', end: true },
      { icon: User, label: 'My Profile', path: '/dashboard/profile' },
    ],
  },
  {
    label: 'Sanctuary Management',
    minRole: 'WORKER',
    items: [
      { icon: Users, label: 'Members', path: '/dashboard/members', minRole: 'WORKER' },
      { icon: UserCheck, label: 'Attendance', path: '/dashboard/attendance', minRole: 'WORKER' },
      { icon: Bell, label: 'First Timers', path: '/dashboard/first-timers', minRole: 'WORKER' },
      { icon: ClipboardList, label: 'Rosters', path: '/dashboard/rosters', minRole: 'WORKER' },
      { icon: Building2, label: 'Departments', path: '/dashboard/departments', minRole: 'DEPARTMENT_HEAD' },
    ],
  },
  {
    label: 'Publishing & Media',
    minRole: 'ADMIN',
    items: [
      { icon: CalendarDays, label: 'Events & Programs', path: '/dashboard/events', minRole: 'ADMIN' },
      { icon: Megaphone, label: 'Announcements', path: '/dashboard/announcements', minRole: 'ADMIN' },
      { icon: BookOpen, label: 'Sermons & Audio', path: '/dashboard/sermons', minRole: 'PASTOR' },
      { icon: CreditCard, label: 'Giving & Tithes', path: '/dashboard/donations', minRole: 'PASTOR' },
    ],
  },
  {
    label: 'Super Admin',
    minRole: 'SUPER_ADMIN',
    items: [
      { icon: ShieldCheck, label: 'Role Management', path: '/dashboard/roles', minRole: 'SUPER_ADMIN' },
    ],
  },
];

// Members (plain MEMBER role) get a leaner overview group
const memberOverviewGroup = {
  label: 'Overview',
  items: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', end: true },
    { icon: User, label: 'My Profile', path: '/dashboard/profile' },
  ],
};

/* ── Mock notifications (clearly labelled samples) ────────────────────────── */

const mockNotifications = [
  {
    id: 'ntf-sample-1',
    isSample: true,
    title: 'Sample · Welcome to your member portal',
    body: 'This is a labelled sample notification. Real alerts will appear here.',
  },
  {
    id: 'ntf-sample-2',
    isSample: true,
    title: 'Sample · New announcement published',
    body: 'Pinned church announcements will surface here as notifications.',
  },
  {
    id: 'ntf-sample-3',
    isSample: true,
    title: 'Sample · Next service reminder',
    body: 'Service reminders will be delivered here before each gathering.',
  },
];

/* ── Layout ───────────────────────────────────────────────────────────────── */

const DashboardLayout = () => {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchBoxRef = useRef(null);

  const isPlainMember = !hasRole('WORKER');

  // Which nav groups this user sees
  const navGroups = isPlainMember
    ? [memberOverviewGroup, memberNavGroup]
    : [...staffNavGroups.slice(0, 1), memberNavGroup, ...staffNavGroups.slice(1)];

  // Close dropdowns when route changes
  useEffect(() => {
    setNotifOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Close search dropdown on outside click
  useEffect(() => {
    if (!searchOpen) return undefined;
    const onDocClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [searchOpen]);

  // Keyboard: Escape closes search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const roleLabelMap = {
    SUPER_ADMIN: 'Super Admin',
    ADMIN: 'Admin',
    PASTOR: 'Pastor',
    DEPARTMENT_HEAD: 'Dept. Head',
    WORKER: 'Worker',
    MEMBER: 'Member',
  };

  const currentRole = user?.role || 'MEMBER';

  // Resolve avatar: prefer uploaded photo stored in localStorage, fallback to initials
  const storedAvatar = user?.id
    ? localStorage.getItem(`rcn_avatar_${user.id}`) || user?.profile?.avatarUrl
    : null;

  const UserAvatar = ({ size = 'md', className = '' }) => {
    const sizeClasses = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
    const initial = user?.profile?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || 'U';

    if (storedAvatar) {
      return (
        <img
          src={storedAvatar}
          alt="Profile"
          className={`${sizeClasses} rounded-full object-cover shadow-sm border-2 border-accent/30 ${className}`}
        />
      );
    }
    return (
      <div className={`${sizeClasses} rounded-xl bg-accent-gradient flex items-center justify-center text-white font-bold shrink-0 shadow-sm ${className}`}>
        {initial}
      </div>
    );
  };

  /* Search across existing mock data — client-side, no new services */
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    mockEvents
      .filter((e) => e.title.toLowerCase().includes(q) || e.location?.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((e) => results.push({ type: 'Event', title: e.title, sub: e.location, to: `/events/${e.id}` }));
    mockSermons
      .filter((s) => s.title.toLowerCase().includes(q) || s.speaker?.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((s) => results.push({ type: 'Sermon', title: s.title, sub: s.speaker, to: `/sermons/${s.id}` }));
    mockAnnouncements
      .filter((a) => a.title.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((a) => results.push({ type: 'Announcement', title: a.title, sub: a.category, to: '/dashboard/my/announcements' }));
    return results;
  }, [searchQuery]);

  const sectionTitle = location.pathname.startsWith('/dashboard/my/')
    ? location.pathname.replace('/dashboard/my/', '').replace('-', ' ')
    : location.pathname.replace('/dashboard', '') || 'Overview';

  return (
    <div className="min-h-screen bg-gray-50/80 dark:bg-[#0D1527] flex transition-colors duration-300">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-primary dark:bg-[#0D1527] z-50 flex flex-col border-r border-white/5 dark:border-white/10 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 shadow-2xl lg:shadow-none`}
        aria-label="Dashboard navigation"
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3 group" aria-label="RCN Portal home">
            <div className="w-10 h-10 rounded-xl bg-accent-gradient flex items-center justify-center shadow-md animate-pulse-glow shrink-0">
              <Flame className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <div className="text-white font-bold text-base font-display tracking-tight flex items-center gap-1.5">
                RCN Portal
              </div>
              <div className="text-white/50 text-[11px] font-sans">
                Remnant Christian Network
              </div>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg lg:hidden text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* User Role Card */}
        <div className="p-4 mx-3 my-3 rounded-2xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-3">
            <UserAvatar size="md" />
            <div className="min-w-0 flex-1">
              <div className="text-white text-xs md:text-sm font-semibold truncate">
                {user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user?.email}
              </div>
              <div className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-accent/20 text-accent border border-accent/30 uppercase tracking-wider">
                {roleLabelMap[currentRole] || currentRole}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-6" aria-label="Main">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.minRole || hasRole(item.minRole)
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label}>
                <div className="px-3 mb-2 text-[10px] font-bold text-white/40 uppercase tracking-widest font-sans">
                  {group.label}
                </div>
                <div className="space-y-1">
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          isActive
                            ? 'bg-accent text-white shadow-md shadow-accent/20 font-semibold'
                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <span className="flex items-center gap-3">
                        <item.icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer Actions */}
        <div className="p-4 border-t border-white/10 space-y-1.5 bg-black/10">
          <Link
            to="/"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-white/70 hover:bg-white/10 hover:text-white transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="flex items-center gap-2.5">
              <ExternalLink className="w-3.5 h-3.5 text-accent" aria-hidden="true" /> Back to Main Website
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" aria-hidden="true" />
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-all font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="bg-white/95 dark:bg-[#0D1527]/95 backdrop-blur-md border-b border-gray-100 dark:border-white/10 px-4 md:px-8 h-18 flex items-center justify-between gap-3 md:gap-4 sticky top-0 z-30 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Breadcrumb / Section Indicator */}
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-gray-400 dark:text-gray-500 min-w-0">
              <span className="text-gray-800 dark:text-gray-200 font-semibold capitalize truncate">
                {sectionTitle}
              </span>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Search */}
            <div ref={searchBoxRef} className="relative hidden sm:block">
              <div className="flex items-center">
                <Search className="absolute left-3 w-4 h-4 text-gray-400 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder="Search events, sermons…"
                  aria-label="Search events, sermons and announcements"
                  className="w-44 md:w-64 pl-9 pr-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                />
              </div>

              {searchOpen && (
                <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white dark:bg-[#141F36] rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 p-2 z-50 animate-fade-in" role="listbox" aria-label="Search results">
                  {searchQuery.trim() === '' ? (
                    <p className="px-3 py-4 text-xs text-gray-400 dark:text-gray-500 text-center">
                      Start typing to search events, sermons and announcements.
                    </p>
                  ) : searchResults.length === 0 ? (
                    <p className="px-3 py-4 text-xs text-gray-400 dark:text-gray-500 text-center">
                      No matches for &ldquo;{searchQuery}&rdquo;.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100 dark:divide-white/5">
                      {searchResults.map((r) => (
                        <Link
                          key={`${r.type}-${r.title}`}
                          to={r.to}
                          onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate group-hover:text-accent transition-colors">
                              {r.title}
                            </p>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{r.sub}</p>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 px-2 py-0.5 rounded-full shrink-0">
                            {r.type}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => { setNotifOpen(!notifOpen); }}
                aria-expanded={notifOpen}
                aria-haspopup="true"
                className="relative p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={`Notifications (${mockNotifications.length} sample items)`}
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent ring-2 ring-white dark:ring-[#0D1527]" aria-hidden="true" />
              </button>

              {/* Notifications Dropdown */}
              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} aria-hidden="true" />
                  <div
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#141F36] rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 p-4 z-50 animate-fade-in"
                    role="dialog"
                    aria-label="Notifications"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/10 mb-3">
                      <span className="font-semibold text-sm text-gray-900 dark:text-white">Notifications</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500 font-semibold">
                        <Info className="w-3 h-3" aria-hidden="true" /> Sample items
                      </span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {mockNotifications.map((n) => (
                        <div key={n.id} className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-dashed border-gray-200 dark:border-white/10">
                          <p className="font-semibold text-gray-900 dark:text-white">{n.title}</p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{n.body}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors py-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> Dismiss
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Avatar */}
            <Link
              to="/dashboard/profile"
              className="flex items-center gap-2 p-1 pl-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              title="View my profile"
              aria-label="View my profile"
            >
              {storedAvatar ? (
                <img
                  src={storedAvatar}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover border-2 border-accent/30 shadow-sm"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-accent-gradient flex items-center justify-center text-white font-bold text-xs shadow-sm">
                  {user?.profile?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 p-4 md:p-8 lg:p-10 transition-colors">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
