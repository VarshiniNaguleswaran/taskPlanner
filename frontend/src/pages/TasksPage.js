import React, { useEffect, useState, useCallback } from 'react';
import { Card, Badge, Button, Modal, Input, Spinner, EmptyState } from '../components/ui';
import api from '../utils/api';

const STATUSES = ['Todo', 'In Progress', 'Review', 'Done', 'Blocked'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Other', 'General'];

const EMPTY_FORM = { title: '', description: '', status: 'Todo', priority: 'Medium', category: 'Work', dueDate: '', estimatedHours: '', tags: '' };

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ status: '', priority: '', category: '', search: '' });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.category) params.append('category', filters.category);
      if (filters.search) params.append('search', filters.search);
      const res = await api.get(`/tasks?${params}`);
      setTasks(res.data.tasks);
      setTotal(res.data.total);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const openNew = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (t) => {
    setEditing(t._id);
    setForm({
      title: t.title, description: t.description || '',
      status: t.status, priority: t.priority,
      category: t.category,
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
      estimatedHours: t.estimatedHours || '',
      tags: (t.tags || []).join(', '),
    });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        dueDate: form.dueDate || undefined,
        estimatedHours: form.estimatedHours ? Number(form.estimatedHours) : 0,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      if (editing) await api.put(`/tasks/${editing}`, payload);
      else await api.post('/tasks', payload);
      setModal(false);
      fetchTasks();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${id}`);
    fetchTasks();
  };

  const handleStatusChange = async (task, newStatus) => {
    await api.put(`/tasks/${task._id}`, { ...task, status: newStatus });
    fetchTasks();
  };

  const setFilter = (key) => (e) => setFilters(f => ({ ...f, [key]: e.target.value }));
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const priorityColor = { Low: '#22C55E', Medium: '#F59E0B', High: '#EF4444', Critical: '#7F1D1D' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)' }}>Tasks</h2>
          <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>{total} total tasks</p>
        </div>
        <Button icon="add" onClick={openNew}>New Task</Button>
      </div>

      {/* Filters */}
      <Card style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 180, background: 'var(--color-surface-container)', borderRadius: 8, padding: '6px 10px', border: '1px solid var(--color-border-subtle)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--color-on-surface-variant)' }}>search</span>
            <input value={filters.search} onChange={setFilter('search')} placeholder="Search tasks..." style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 13, color: 'var(--color-on-surface)', width: '100%' }} />
          </div>
          {[
            { key: 'status', options: ['', ...STATUSES], label: 'Status' },
            { key: 'priority', options: ['', ...PRIORITIES], label: 'Priority' },
            { key: 'category', options: ['', ...CATEGORIES], label: 'Category' },
          ].map(({ key, options, label }) => (
            <select key={key} value={filters[key]} onChange={setFilter(key)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--color-border-subtle)', background: 'var(--color-surface-card)', fontSize: 13, color: 'var(--color-on-surface)' }}>
              <option value="">{label}</option>
              {options.filter(Boolean).map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ))}
        </div>
      </Card>

      {/* Task table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center' }}><Spinner /></div>
        ) : tasks.length === 0 ? (
          <EmptyState icon="assignment" title="No tasks found" sub="Create your first task to get started" action={<Button icon="add" onClick={openNew}>New Task</Button>} />
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--color-surface-container)', borderBottom: '1px solid var(--color-border-subtle)' }}>
                {['Task', 'Category', 'Priority', 'Status', 'Due Date', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.04em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, i) => (
                <tr key={task._id} style={{ borderBottom: '1px solid var(--color-border-subtle)', background: i % 2 === 0 ? 'var(--color-surface-card)' : 'var(--color-surface-container-lowest)' }}>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 3, height: 28, borderRadius: 2, background: priorityColor[task.priority] || '#ccc', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-on-surface)' }}>{task.title}</div>
                        {task.description && <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{task.description}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--color-on-surface-variant)' }}>{task.category}</td>
                  <td style={{ padding: '10px 14px' }}><Badge text={task.priority} /></td>
                  <td style={{ padding: '10px 14px' }}>
                    <select value={task.status} onChange={e => handleStatusChange(task, e.target.value)} style={{ border: 'none', background: 'transparent', fontSize: 12, cursor: 'pointer', color: 'var(--color-on-surface)' }}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: 12, color: task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done' ? '#EF4444' : 'var(--color-on-surface-variant)' }}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(task)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)', padding: 4 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                      </button>
                      <button onClick={() => handleDelete(task._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: 4 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Task Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Task' : 'New Task'}>
        <Input label="Title" value={form.title} onChange={set('title')} placeholder="Task title" required />
        <Input label="Description" type="textarea" value={form.description} onChange={set('description')} placeholder="Optional description..." />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="Status" type="select" value={form.status} onChange={set('status')} options={STATUSES} />
          <Input label="Priority" type="select" value={form.priority} onChange={set('priority')} options={PRIORITIES} />
          <Input label="Category" type="select" value={form.category} onChange={set('category')} options={CATEGORIES} />
          <Input label="Due Date" type="date" value={form.dueDate} onChange={set('dueDate')} />
          <Input label="Est. Hours" type="number" value={form.estimatedHours} onChange={set('estimatedHours')} placeholder="0" />
          <Input label="Tags (comma-separated)" value={form.tags} onChange={set('tags')} placeholder="design, ux, sprint" />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving || !form.title.trim()}>
            {saving ? 'Saving…' : editing ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
