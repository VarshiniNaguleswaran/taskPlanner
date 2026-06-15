import React, { useEffect, useState } from 'react';
import { Card, KpiCard, Spinner, Badge } from '../components/ui';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area } from 'recharts';
import api from '../utils/api';

const COLORS = ['#0a2540', '#fb7800', '#6161FF', '#22C55E', '#EF4444', '#F59E0B'];

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [productivity, setProductivity] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [range, setRange] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/analytics/dashboard'),
      api.get(`/analytics/productivity?range=${range}`),
      api.get('/tasks?limit=10&status=Done'),
    ]).then(([d, p, t]) => {
      setDashboard(d.data);
      setProductivity(p.data);
      setTasks(t.data.tasks);
    }).finally(() => setLoading(false));
  }, [range]);

  if (loading) return <div style={{ textAlign: 'center', paddingTop: 64 }}><Spinner size={36} /></div>;

  const kpis = dashboard?.kpis || {};
  const charts = dashboard?.charts || {};
  const { taskTrend = [], hoursByCategory = [], dailyCompletion = [] } = productivity || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)' }}>Personal Analytics</h2>
          <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>Your productivity insights and performance data</p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['7d', '30d', '90d'].map(r => (
            <button key={r} onClick={() => setRange(r)} style={{
              padding: '6px 14px', borderRadius: 8, border: '1px solid var(--color-border-subtle)',
              background: range === r ? 'var(--color-primary)' : 'var(--color-surface-card)',
              color: range === r ? '#fff' : 'var(--color-on-surface)', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            }}>{r}</button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
        <KpiCard label="Total Tasks" value={kpis.totalTasks || 0} icon="assignment" color="#0a2540" />
        <KpiCard label="Completion Rate" value={`${kpis.completionRate || 0}%`} icon="check_circle" color="#22C55E" trend={kpis.completionRate > 60 ? 8 : -4} />
        <KpiCard label="This Week Done" value={kpis.weekCompleted || 0} icon="trending_up" color="#6161FF" />
        <KpiCard label="Overdue Tasks" value={kpis.overdueCount || 0} icon="warning" color="#EF4444" />
        <KpiCard label="Active Goals" value={kpis.activeGoals || 0} icon="flag" color="#994700" />
        <KpiCard label="Goals Achieved" value={kpis.completedGoals || 0} icon="emoji_events" color="#F59E0B" />
      </div>

      {/* Main charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        {/* Task completion trend */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>Daily Task Completions</h3>
          {dailyCompletion.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={dailyCompletion}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fb7800" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#fb7800" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="_id" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#fb7800" fill="url(#colorCount)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', textAlign: 'center', padding: 32 }}>No completion data for this period</p>}
        </Card>

        {/* Priority breakdown */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>By Priority</h3>
          {charts.tasksByPriority?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={charts.tasksByPriority} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={75} innerRadius={35} label={false}>
                  {charts.tasksByPriority.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend formatter={v => <span style={{ fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', textAlign: 'center', padding: 32 }}>No data</p>}
        </Card>
      </div>

      {/* Weekly task trend */}
      {taskTrend.length > 0 && (
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>Weekly Created vs Completed</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={taskTrend.map(t => ({ week: `W${t._id.week}`, created: t.created, completed: t.completed }))}>
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend formatter={v => <span style={{ fontSize: 11 }}>{v}</span>} />
              <Bar dataKey="created" fill="#0a2540" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" fill="#22C55E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Hours by category + Recent completed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>Hours by Category</h3>
          {hoursByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hoursByCategory} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="_id" tick={{ fontSize: 11 }} width={60} />
                <Tooltip />
                <Bar dataKey="hours" fill="#6161FF" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', textAlign: 'center', padding: 32 }}>Log actual hours on tasks to see this</p>}
        </Card>

        {/* High impact completed tasks */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>Recently Completed</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {tasks.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', textAlign: 'center', padding: 24 }}>No completed tasks yet</p>
            ) : tasks.map(t => (
              <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, background: 'var(--color-surface-container-low)', border: '1px solid var(--color-border-subtle)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#22C55E' }}>check_circle</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-on-surface)' }}>{t.title}</div>
                  <div style={{ fontSize: 10, color: 'var(--color-on-surface-variant)' }}>
                    {t.completedAt ? new Date(t.completedAt).toLocaleDateString() : '—'} · {t.category}
                  </div>
                </div>
                <Badge text={t.priority} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Monthly intelligence summary card */}
      <Card style={{ background: 'var(--color-primary)', border: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 36, color: 'rgba(255,255,255,0.8)' }}>auto_awesome</span>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 4 }}>Monthly Intelligence Summary</h3>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
              You've completed <strong style={{ color: '#fb7800' }}>{kpis.doneTasks || 0}</strong> tasks with a{' '}
              <strong style={{ color: '#22C55E' }}>{kpis.completionRate || 0}%</strong> completion rate.{' '}
              {kpis.overdueCount > 0
                ? `You have ${kpis.overdueCount} overdue tasks that need attention.`
                : 'You have no overdue tasks — great job staying on top of things!'}
              {' '}Keep up your habit streaks and you'll hit your goals ahead of schedule.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
