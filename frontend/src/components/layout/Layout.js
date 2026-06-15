import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? 64 : 260;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)' }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <Topbar sidebarWidth={sidebarWidth} />
      <main style={{
        marginLeft: sidebarWidth,
        paddingTop: 'var(--topbar-height)',
        minHeight: '100vh',
        transition: 'margin-left 0.2s ease',
        padding: `calc(var(--topbar-height) + 24px) 24px 24px`,
      }}>
        <Outlet />
      </main>
    </div>
  );
}
