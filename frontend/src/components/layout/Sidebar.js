import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/schedule', icon: 'calendar_view_day', label: 'Schedule' },
  { to: '/tasks', icon: 'assignment', label: 'Tasks' },
  { to: '/habits', icon: 'track_changes', label: 'Habits & Goals' },
  { to: '/analytics', icon: 'analytics', label: 'Analytics' },
];

const BOTTOM_ITEMS = [
  { to: '#', icon: 'notifications', label: 'Notifications' },
  { to: '#', icon: 'settings', label: 'Settings' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const s = {
    sidebar: {
      position: 'fixed', left: 0, top: 0, height: '100%',
      width: collapsed ? 64 : 'var(--sidebar-width)',
      zIndex: 50,
      background: 'var(--color-surface-container-lowest)',
      borderRight: '1px solid var(--color-border-subtle)',
      display: 'flex', flexDirection: 'column',
      padding: '16px 8px',
      transition: 'width 0.2s ease',
      overflow: 'hidden',
    },
    logo: {
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '4px 8px', marginBottom: 32,
    },
    logoIcon: {
      width: 36, height: 36, borderRadius: 8,
      background: 'var(--color-primary-container)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    },
    logoText: {
      fontWeight: 700, fontSize: 16, color: 'var(--color-primary)',
      letterSpacing: '-0.02em', whiteSpace: 'nowrap',
      opacity: collapsed ? 0 : 1, transition: 'opacity 0.15s',
    },
    nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2 },
    navItem: (isActive) => ({
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '10px 12px', borderRadius: 8,
      textDecoration: 'none', cursor: 'pointer',
      background: isActive ? 'var(--color-secondary-container)' : 'transparent',
      color: isActive ? 'var(--color-on-secondary)' : 'var(--color-on-surface-variant)',
      fontWeight: isActive ? 600 : 400,
      fontSize: 13,
      transition: 'background 0.15s, color 0.15s',
      whiteSpace: 'nowrap',
    }),
    icon: { fontSize: 20, flexShrink: 0 },
    divider: { height: 1, background: 'var(--color-border-subtle)', margin: '8px 4px' },
    userCard: {
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '10px 12px', borderRadius: 8,
      background: 'var(--color-surface-container)',
      marginTop: 8,
    },
    avatar: {
      width: 32, height: 32, borderRadius: '50%',
      background: 'var(--color-primary-container)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--color-on-primary-container)',
      fontWeight: 700, fontSize: 13, flexShrink: 0,
    },
    userInfo: { flex: 1, minWidth: 0, opacity: collapsed ? 0 : 1, transition: 'opacity 0.15s' },
    userName: { fontSize: 13, fontWeight: 600, color: 'var(--color-on-surface)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    userRole: { fontSize: 11, color: 'var(--color-on-surface-variant)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    toggleBtn: {
      position: 'absolute', top: 20, right: -12,
      width: 24, height: 24, borderRadius: '50%',
      background: 'var(--color-surface-card)',
      border: '1px solid var(--color-border-subtle)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      zIndex: 10,
    },
  };

  return (
    <aside style={s.sidebar}>
      {/* Toggle button */}
      <button onClick={onToggle} style={s.toggleBtn} title="Toggle sidebar">
        <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--color-on-surface-variant)' }}>
          {collapsed ? 'chevron_right' : 'chevron_left'}
        </span>
      </button>

      {/* Logo */}
      <div style={s.logo}>
        <div style={s.logoIcon}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--color-on-primary-container)' }}>dataset</span>
        </div>
        <span style={s.logoText}>WorkforceOS</span>
      </div>

      {/* Primary nav */}
      <nav style={s.nav}>
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink key={to} to={to} style={({ isActive }) => s.navItem(isActive)}>
            <span className="material-symbols-outlined" style={{ ...s.icon, fontVariationSettings: "'FILL' 1" }}>{icon}</span>
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}

        <div style={s.divider} />

        {BOTTOM_ITEMS.map(({ to, icon, label }) => (
          <a key={label} href={to} style={s.navItem(false)}>
            <span className="material-symbols-outlined" style={s.icon}>{icon}</span>
            {!collapsed && <span>{label}</span>}
          </a>
        ))}

        <div
          onClick={handleLogout}
          style={{ ...s.navItem(false), cursor: 'pointer' }}
          title="Logout"
        >
          <span className="material-symbols-outlined" style={s.icon}>logout</span>
          {!collapsed && <span>Logout</span>}
        </div>
      </nav>

      {/* User card */}
      <div style={s.userCard}>
        <div style={s.avatar}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
        <div style={s.userInfo}>
          <div style={s.userName}>{user?.name || 'User'}</div>
          <div style={s.userRole}>{user?.role || 'Employee'}</div>
        </div>
      </div>
    </aside>
  );
}
