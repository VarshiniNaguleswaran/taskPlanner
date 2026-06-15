import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/schedule': 'Life Schedule',
  '/tasks': 'Tasks',
  '/habits': 'Habits & Goals',
  '/analytics': 'Personal Analytics',
};

export default function Topbar({ sidebarWidth }) {
  const location = useLocation();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const title = PAGE_TITLES[location.pathname] || 'WorkforceOS';

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const s = {
    topbar: {
      position: 'fixed', top: 0, right: 0,
      left: sidebarWidth,
      height: 'var(--topbar-height)',
      background: 'rgba(247, 249, 251, 0.9)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--color-border-subtle)',
      display: 'flex', alignItems: 'center',
      padding: '0 24px', gap: 16,
      zIndex: 40, transition: 'left 0.2s ease',
    },
    title: { fontWeight: 700, fontSize: 18, color: 'var(--color-primary)', letterSpacing: '-0.01em', flex: 1 },
    date: { fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 2 },
    searchWrap: {
      display: 'flex', alignItems: 'center', gap: 8,
      background: 'var(--color-surface-container)',
      border: '1px solid var(--color-border-subtle)',
      borderRadius: 8, padding: '6px 12px',
      width: 220,
    },
    searchInput: {
      border: 'none', outline: 'none', background: 'transparent',
      fontSize: 13, color: 'var(--color-on-surface)', width: '100%',
    },
    iconBtn: {
      width: 36, height: 36, borderRadius: 8,
      background: 'var(--color-surface-container)',
      border: '1px solid var(--color-border-subtle)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', color: 'var(--color-on-surface-variant)',
      transition: 'background 0.15s',
    },
    avatar: {
      width: 32, height: 32, borderRadius: '50%',
      background: 'var(--color-primary-container)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: 12, color: 'var(--color-on-primary-container)',
      cursor: 'pointer',
    },
  };

  return (
    <header style={s.topbar}>
      <div>
        <div style={s.title}>{title}</div>
        <div style={s.date}>{today}</div>
      </div>

      <div style={s.searchWrap}>
        <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--color-on-surface-variant)' }}>search</span>
        <input
          style={s.searchInput}
          placeholder="Search tasks, events..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div style={s.iconBtn} title="Notifications">
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>notifications</span>
      </div>

      <div style={s.avatar} title={user?.name}>
        {user?.name?.[0]?.toUpperCase() || 'U'}
      </div>
    </header>
  );
}
