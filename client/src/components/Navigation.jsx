import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import '../styles/navigation.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', shortLabel: 'DB', icon: 'DS' },
  { to: '/projects', label: 'Projects', shortLabel: 'PR', icon: 'PJ' },
  { to: '/tasks', label: 'Tasks', shortLabel: 'TS', icon: 'TK' },
  { to: '/team', label: 'Team', shortLabel: 'TM', icon: 'TM' },
  { to: '/settings', label: 'Settings', shortLabel: 'ST', icon: 'ST' }
];

const routeTitles = {
  '/dashboard': 'Workspace overview',
  '/projects': 'Project studio',
  '/tasks': 'Task desk',
  '/team': 'Team board',
  '/settings': 'Profile settings'
};

export default function Navigation({ sidebarOpen, setSidebarOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isAdmin = user?.role === 'admin';

  const currentTitle =
    Object.entries(routeTitles).find(([route]) => location.pathname.startsWith(route))?.[1] ||
    'Team Task Manager';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <NavLink to="/dashboard" className="sidebar-logo">
            <span className="logo-mark">EA</span>
            {sidebarOpen && (
              <span className="logo-copy">
                <strong>Ethara Flow</strong>
                <small>Task workspace</small>
              </span>
            )}
          </NavLink>
          <button
            type="button"
            className="toggle-btn"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? '<' : '>'}
          </button>
        </div>

        <div className="sidebar-profile">
          <div className="user-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</div>
          {sidebarOpen && (
            <div className="user-copy">
              <p>{user?.name}</p>
              <span>{user?.role === 'admin' ? 'Workspace lead' : 'Team member'}</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{sidebarOpen ? item.icon : item.shortLabel}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="soft-action" onClick={() => navigate('/settings')}>
            {sidebarOpen ? 'Open settings' : 'ST'}
          </button>
          <button type="button" className="logout-action" onClick={handleLogout}>
            {sidebarOpen ? 'Log out' : 'LG'}
          </button>
        </div>
      </aside>

      <header className="topbar">
        <div className="topbar-copy">
          <span className="eyebrow">Creative team cockpit</span>
          <h1>{currentTitle}</h1>
        </div>

        <div className="topbar-tabs">
          {navItems.slice(0, 4).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `topbar-tab ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="topbar-actions">
          {isAdmin ? (
            <button type="button" className="ghost-action" onClick={() => navigate('/projects?compose=1')}>
              New project
            </button>
          ) : (
            <button type="button" className="ghost-action" onClick={() => navigate('/tasks')}>
              My tasks
            </button>
          )}
          <button type="button" className="ghost-action" onClick={() => navigate('/settings')}>
            Settings
          </button>
          <button type="button" className="profile-action" onClick={() => navigate('/settings')}>
            <span>{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</span>
          </button>
        </div>
      </header>
    </>
  );
}
