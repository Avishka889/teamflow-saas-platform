import { useContext, useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  Bell,
  Search,
} from 'lucide-react';
import Logo from '../components/Logo';
import { AuthContext } from '../context/AuthContext';
import './DashboardLayout.css';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/workspaces', icon: FolderKanban, label: 'Workspaces' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
    : '??';

  return (
    <div className="dashboard-shell">
      {/* ---------- Sidebar Backdrop (mobile) ---------- */}
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* ---------- Sidebar ---------- */}
      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
      >
        {/* Collapse toggle (desktop) */}
        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>

        {/* Brand */}
        <div className="sidebar-brand">
          <Logo size={28} iconOnly={collapsed} linkToHome />
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              className={({ isActive }) =>
                `sidebar-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon />
              <span className="sidebar-nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User / Logout */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name ?? 'User'}</div>
              <div className="sidebar-user-email">{user?.email ?? ''}</div>
            </div>
            <button
              className="sidebar-logout-btn"
              onClick={logout}
              title="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* ---------- Top Bar ---------- */}
      <header
        className={`topbar ${collapsed ? 'sidebar-collapsed' : ''}`}
      >
        <div className="topbar-left">
          <button
            className="topbar-hamburger"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="topbar-search">
            <Search className="topbar-search-icon" />
            <input
              className="topbar-search-input"
              type="text"
              placeholder="Search anything…"
              readOnly
            />
          </div>
        </div>

        <div className="topbar-right">
          <span className="topbar-greeting">
            Welcome back, <strong>{user?.name?.split(' ')[0] ?? 'User'}</strong>
          </span>

          <button className="topbar-icon-btn" title="Notifications">
            <Bell />
            <span className="topbar-notif-dot" />
          </button>
        </div>
      </header>

      {/* ---------- Main Content ---------- */}
      <main
        className={`dashboard-main ${collapsed ? 'sidebar-collapsed' : ''}`}
      >
        <div className="dashboard-content-enter" key={location.pathname}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
