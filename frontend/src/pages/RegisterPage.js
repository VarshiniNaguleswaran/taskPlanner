import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/ui';

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '', department: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await register(form);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const s = {
    page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #000f22 0%, #0a2540 50%, #1a3a5c 100%)', padding: 16 },
    card: { background: 'rgba(255,255,255,0.97)', borderRadius: 20, padding: '36px 32px', width: '100%', maxWidth: 460, boxShadow: '0 25px 60px rgba(0,0,0,0.3)' },
    title: { fontSize: 22, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 4 },
    subtitle: { fontSize: 13, color: 'var(--color-on-surface-variant)', marginBottom: 24 },
    error: { background: '#FEE2E2', color: '#991B1B', padding: '10px 12px', borderRadius: 8, fontSize: 12, marginBottom: 14 },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
    link: { color: 'var(--color-secondary-container)', fontWeight: 600, textDecoration: 'none', fontSize: 13 },
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.title}>Create Account</div>
        <p style={s.subtitle}>Join WorkforceOS and take control of your schedule</p>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <Input label="Full Name" value={form.name} onChange={set('name')} placeholder="Alex Rivers" required />
          <Input label="Email" type="email" value={form.email} onChange={set('email')} placeholder="you@company.com" required />
          <Input label="Password" type="password" value={form.password} onChange={set('password')} placeholder="Min 6 characters" required />
          <div style={s.row}>
            <Input label="Role" value={form.role} onChange={set('role')} placeholder="e.g. Manager" />
            <Input label="Department" value={form.department} onChange={set('department')} placeholder="e.g. Operations" />
          </div>
          <Button style={{ width: '100%', marginTop: 8 }} size="lg" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
          Already have an account? <Link to="/login" style={s.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
