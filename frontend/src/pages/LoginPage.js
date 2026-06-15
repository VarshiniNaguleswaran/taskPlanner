import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/ui';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: 'alex@workforceos.com', password: 'password123' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const s = {
    page: {
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #000f22 0%, #0a2540 50%, #1a3a5c 100%)',
      padding: 16,
    },
    card: {
      background: 'rgba(255,255,255,0.97)', borderRadius: 20,
      padding: '40px 36px', width: '100%', maxWidth: 420,
      boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
    },
    logo: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 },
    logoIcon: {
      width: 44, height: 44, borderRadius: 12,
      background: 'var(--color-primary-container)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    },
    title: { fontSize: 24, fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '-0.02em' },
    subtitle: { fontSize: 13, color: 'var(--color-on-surface-variant)', marginBottom: 28 },
    error: { background: '#FEE2E2', color: '#991B1B', padding: '10px 12px', borderRadius: 8, fontSize: 12, marginBottom: 16 },
    link: { color: 'var(--color-secondary-container)', fontWeight: 600, textDecoration: 'none', fontSize: 13 },
    demo: { marginTop: 16, padding: '10px 12px', background: 'var(--color-surface-container)', borderRadius: 8, fontSize: 11, color: 'var(--color-on-surface-variant)', lineHeight: 1.8 },
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>
          <div style={s.logoIcon}>
            <span className="material-symbols-outlined" style={{ fontSize: 22, color: 'var(--color-on-primary-container)' }}>dataset</span>
          </div>
          <div>
            <div style={s.title}>WorkforceOS</div>
          </div>
        </div>
        <p style={s.subtitle}>Enterprise Schedule Tracker — sign in to your workspace</p>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@company.com" required />
          <Input label="Password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" required />
          <Button style={{ width: '100%', marginTop: 8 }} size="lg" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
          Don't have an account? <Link to="/register" style={s.link}>Create one</Link>
        </p>

        <div style={s.demo}>
          <strong>Demo credentials</strong><br />
          Email: alex@workforceos.com<br />
          Password: password123
        </div>
      </div>
    </div>
  );
}
