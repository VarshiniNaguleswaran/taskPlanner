import React from 'react';

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style, glass, onClick }) {
  return (
    <div
      onClick={onClick}
      className={glass ? 'glass-card' : ''}
      style={{
        background: glass ? undefined : 'var(--color-surface-card)',
        borderRadius: 12,
        border: '1px solid var(--color-border-subtle)',
        boxShadow: 'var(--shadow-card)',
        padding: 20,
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── KPI Card ──────────────────────────────────────────────────────────────────
export function KpiCard({ label, value, icon, color, trend, sub }) {
  return (
    <Card glass style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: color + '18',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 20, color }}>{icon}</span>
        </div>
        {trend != null && (
          <span style={{
            fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
            background: trend >= 0 ? '#DCFCE7' : '#FEE2E2',
            color: trend >= 0 ? '#166534' : '#991B1B',
          }}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-primary)', lineHeight: 1.2 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--color-outline)', marginTop: 2 }}>{sub}</div>}
    </Card>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
const STATUS_STYLES = {
  'Todo': { bg: '#F1F5F9', color: '#475569' },
  'In Progress': { bg: '#DBEAFE', color: '#1D4ED8' },
  'Review': { bg: '#FEF3C7', color: '#92400E' },
  'Done': { bg: '#DCFCE7', color: '#166534' },
  'Blocked': { bg: '#FEE2E2', color: '#991B1B' },
  'Low': { bg: '#DCFCE7', color: '#15803D' },
  'Medium': { bg: '#FEF3C7', color: '#92400E' },
  'High': { bg: '#FEE2E2', color: '#B91C1C' },
  'Critical': { bg: '#FEF2F2', color: '#7F1D1D' },
  'active': { bg: '#DBEAFE', color: '#1D4ED8' },
  'completed': { bg: '#DCFCE7', color: '#166534' },
  'on-hold': { bg: '#F1F5F9', color: '#475569' },
};

export function Badge({ text, type }) {
  const style = STATUS_STYLES[type || text] || { bg: '#F1F5F9', color: '#475569' };
  return (
    <span style={{
      fontSize: 11, fontWeight: 600, padding: '2px 8px',
      borderRadius: 9999, background: style.bg, color: style.color,
      display: 'inline-block', whiteSpace: 'nowrap',
    }}>
      {text}
    </span>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({ children, onClick, variant = 'primary', size = 'md', icon, disabled, style }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 6, fontFamily: 'Inter', fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1, border: 'none',
    transition: 'background 0.15s, transform 0.1s',
    borderRadius: 8,
  };
  const sizes = { sm: { fontSize: 12, padding: '5px 10px' }, md: { fontSize: 13, padding: '8px 16px' }, lg: { fontSize: 14, padding: '10px 20px' } };
  const variants = {
    primary: { background: 'var(--color-primary)', color: '#fff' },
    secondary: { background: 'var(--color-secondary-container)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--color-on-surface-variant)', border: '1px solid var(--color-border-subtle)' },
    danger: { background: '#EF4444', color: '#fff' },
  };

  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {icon && <span className="material-symbols-outlined" style={{ fontSize: size === 'sm' ? 14 : 16 }}>{icon}</span>}
      {children}
    </button>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 520 }) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--color-surface-card)',
        borderRadius: 16, width: '100%', maxWidth: width,
        boxShadow: 'var(--shadow-modal)', overflow: 'hidden',
        animation: 'fadeIn 0.15s ease-out',
      }} onClick={e => e.stopPropagation()}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid var(--color-border-subtle)',
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-primary)' }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)', display: 'flex' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
          </button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, value, onChange, type = 'text', placeholder, required, style, options }) {
  const inputStyle = {
    width: '100%', padding: '8px 12px', fontSize: 13,
    border: '1px solid var(--color-border-subtle)',
    borderRadius: 8, background: 'var(--color-surface-card)',
    color: 'var(--color-on-surface)', outline: 'none',
    fontFamily: 'Inter',
  };

  return (
    <div style={{ marginBottom: 14, ...style }}>
      {label && <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--color-on-surface-variant)', marginBottom: 5 }}>{label}{required && ' *'}</label>}
      {type === 'select' ? (
        <select value={value} onChange={onChange} style={inputStyle}>
          {options?.map(o => (
            <option key={o.value || o} value={o.value || o}>{o.label || o}</option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea value={value} onChange={onChange} placeholder={placeholder} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
      ) : (
        <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} style={inputStyle} />
      )}
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 24 }) {
  return (
    <>
      <div style={{
        width: size, height: size,
        border: `3px solid var(--color-border-subtle)`,
        borderTopColor: 'var(--color-secondary-container)',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite',
        margin: '0 auto',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, sub, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px' }}>
      <span className="material-symbols-outlined" style={{ fontSize: 48, color: 'var(--color-outline-variant)', display: 'block', marginBottom: 12 }}>{icon}</span>
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-on-surface)', marginBottom: 6 }}>{title}</div>
      {sub && <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', marginBottom: 16 }}>{sub}</div>}
      {action}
    </div>
  );
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
export function ProgressBar({ value, color, height = 6 }) {
  return (
    <div style={{ height, background: 'var(--color-border-subtle)', borderRadius: height, overflow: 'hidden' }}>
      <div style={{
        height: '100%', width: `${Math.min(100, value)}%`,
        background: color || 'var(--color-secondary-container)',
        borderRadius: height, transition: 'width 0.4s ease',
      }} />
    </div>
  );
}
