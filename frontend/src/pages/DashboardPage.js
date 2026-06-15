import React, { useEffect, useState } from 'react';
import { KpiCard, Card, Badge, Spinner, EmptyState, ProgressBar } from '../components/ui';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#0a2540', '#fb7800', '#6161FF', '#22C55E', '#EF4444'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/dashboard'),
      api.get('/tasks?limit=5&status=In Progress'),
      api.get('/goals?status=active'),
    ]).then(([a, t, g]) => {
      setData(a.data);
      setTasks(t.data.tasks);
      setGoals(g.data.slice(0, 3));
    }).finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={36} /></div>;

  const kpis = data?.kpis || {};
  const charts = data?.charts || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Greeting */}
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '-0.02em' }}>
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', marginTop: 4 }}>
          You have <strong>{kpis.inProgressTasks || 0}</strong> tasks in progress and <strong>{kpis.scheduleThisWeek || 0}</strong> events this week.
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        <KpiCard label="Total Tasks" value={kpis.totalTasks || 0} icon="assignment" color="#0a2540" sub={`${kpis.doneTasks || 0} completed`} />
        <KpiCard label="Completion Rate" value={`${kpis.completionRate || 0}%`} icon="check_circle" color="#22C55E" trend={kpis.completionRate > 50 ? 5 : -3} />
        <KpiCard label="In Progress" value={kpis.inProgressTasks || 0} icon="pending" color="#fb7800" />
        <KpiCard label="Overdue" value={kpis.overdueCount || 0} icon="warning" color="#EF4444" />
        <KpiCard label="Active Habits" value={kpis.totalHabits || 0} icon="track_changes" color="#6161FF" />
        <KpiCard label="Active Goals" value={kpis.activeGoals || 0} icon="flag" color="#994700" sub={`${kpis.completedGoals || 0} completed`} />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        {/* Daily completion trend */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>Task Completion (Last 30 days)</h3>
          {charts.dailyCompletion?.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={charts.dailyCompletion}>
                <XAxis dataKey="_id" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#fb7800" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyState icon="bar_chart" title="No completion data yet" sub="Complete some tasks to see your trend" />}
        </Card>

        {/* Tasks by priority */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>By Priority</h3>
          {charts.tasksByPriority?.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={charts.tasksByPriority} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={70} label={({ _id }) => _id}>
                  {charts.tasksByPriority.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyState icon="pie_chart" title="No data" />}
        </Card>
      </div>

      {/* Active tasks + Goals */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16 }}>
        {/* Active tasks */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>In Progress Tasks</h3>
          {tasks.length === 0 ? (
            <EmptyState icon="assignment" title="No tasks in progress" sub="All caught up!" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {tasks.map(task => (
                <div key={task._id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', borderRadius: 8,
                  background: 'var(--color-surface-container-low)',
                  border: '1px solid var(--color-border-subtle)',
                }}>
                  <div style={{
                    width: 4, height: 36, borderRadius: 2, flexShrink: 0,
                    background: task.priority === 'Critical' ? '#EF4444' : task.priority === 'High' ? '#F59E0B' : '#22C55E',
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-on-surface)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>{task.category}</div>
                  </div>
                  <Badge text={task.priority} />
                  {task.dueDate && (
                    <span style={{ fontSize: 11, color: new Date(task.dueDate) < new Date() ? '#EF4444' : 'var(--color-on-surface-variant)' }}>
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Goals progress */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>Goal Progress</h3>
          {goals.length === 0 ? (
            <EmptyState icon="flag" title="No active goals" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {goals.map(goal => (
                <div key={goal._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-on-surface)' }}>{goal.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>{goal.category}</div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: goal.color || 'var(--color-secondary)' }}>{goal.progress}%</span>
                  </div>
                  <ProgressBar value={goal.progress} color={goal.color} height={6} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Category breakdown */}
      {charts.tasksByCategory?.length > 0 && (
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 16 }}>Tasks by Category</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={charts.tasksByCategory} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="_id" tick={{ fontSize: 11 }} width={70} />
              <Tooltip />
              <Bar dataKey="count" fill="#0a2540" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
