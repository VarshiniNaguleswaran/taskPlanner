import React, { useEffect, useState, useCallback } from 'react';
import { Card, Button, Modal, Input, Badge, Spinner, EmptyState } from '../components/ui';
import api from '../utils/api';

const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Other'];
const COLORS_MAP = { Work: '#0a2540', Personal: '#22C55E', Health: '#EF4444', Learning: '#6161FF', Social: '#F59E0B', Other: '#94A3B8' };
const EMPTY_FORM = { title: '', description: '', category: 'Work', startTime: '', endTime: '', isAllDay: false, location: '', recurrence: 'none', notes: '' };

function getWeekDays(base) {
  const d = new Date(base);
  d.setDate(d.getDate() - d.getDay()); // Sunday
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(d);
    day.setDate(d.getDate() + i);
    return day;
  });
}

const HOUR_HEIGHT = 48;
const START_HOUR = 7;
const END_HOUR = 22;

export default function SchedulePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState('week'); // week | list

  const weekDays = getWeekDays(currentDate);
  const weekStart = weekDays[0];
  const weekEnd = weekDays[6];

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const start = weekStart.toISOString();
      const end = new Date(weekEnd.getTime() + 24 * 3600000).toISOString();
      const res = await api.get(`/schedule?start=${start}&end=${end}`);
      setEvents(res.data);
    } finally { setLoading(false); }
  }, [weekStart.toDateString()]); // eslint-disable-line

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const openNew = () => {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const dt = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(now.getHours())}:00`;
    const dt2 = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(now.getHours()+1)}:00`;
    setEditing(null); setForm({ ...EMPTY_FORM, startTime: dt, endTime: dt2 }); setModal(true);
  };

  const openEdit = (ev) => {
    setEditing(ev._id);
    setForm({
      title: ev.title, description: ev.description || '',
      category: ev.category, location: ev.location || '',
      startTime: ev.startTime.slice(0, 16),
      endTime: ev.endTime.slice(0, 16),
      isAllDay: ev.isAllDay, recurrence: ev.recurrence || 'none',
      notes: ev.notes || '',
    });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const payload = { ...form, color: COLORS_MAP[form.category] || '#0a2540' };
      if (editing) await api.put(`/schedule/${editing}`, payload);
      else await api.post('/schedule', payload);
      setModal(false); fetchEvents();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    await api.delete(`/schedule/${id}`); fetchEvents();
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const today = new Date();
  const isToday = (d) => d.toDateString() === today.toDateString();

  const eventsForDay = (day) => events.filter(ev => {
    const d = new Date(ev.startTime);
    return d.toDateString() === day.toDateString();
  });

  const eventTop = (ev) => {
    const h = new Date(ev.startTime).getHours() + new Date(ev.startTime).getMinutes() / 60;
    return Math.max(0, (h - START_HOUR) * HOUR_HEIGHT);
  };

  const eventHeight = (ev) => {
    const diff = (new Date(ev.endTime) - new Date(ev.startTime)) / 3600000;
    return Math.max(HOUR_HEIGHT / 2, diff * HOUR_HEIGHT);
  };

  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() - 7); setCurrentDate(d); }} style={{ background: 'none', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
          </button>
          <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--color-primary)' }}>
            {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – {weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
          <button onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() + 7); setCurrentDate(d); }} style={{ background: 'none', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
          </button>
          <button onClick={() => setCurrentDate(new Date())} style={{ background: 'var(--color-surface-container)', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Today</button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant={view === 'week' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('week')} icon="calendar_view_week">Week</Button>
          <Button variant={view === 'list' ? 'primary' : 'ghost'} size="sm" onClick={() => setView('list')} icon="list">List</Button>
          <Button icon="add" onClick={openNew}>Add Event</Button>
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', paddingTop: 48 }}><Spinner /></div> : (
        view === 'week' ? (
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: '56px repeat(7, 1fr)', borderBottom: '1px solid var(--color-border-subtle)' }}>
              <div />
              {weekDays.map((day, i) => (
                <div key={i} style={{ padding: '10px 8px', textAlign: 'center', borderLeft: '1px solid var(--color-border-subtle)', background: isToday(day) ? 'var(--color-primary)' : 'var(--color-surface-container)' }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: isToday(day) ? 'rgba(255,255,255,0.7)' : 'var(--color-on-surface-variant)', textTransform: 'uppercase' }}>{DAY_LABELS[i]}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: isToday(day) ? '#fff' : 'var(--color-on-surface)' }}>{day.getDate()}</div>
                </div>
              ))}
            </div>

            {/* Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '56px repeat(7, 1fr)', maxHeight: 600, overflowY: 'auto' }}>
              {/* Hours column */}
              <div>
                {Array.from({ length: END_HOUR - START_HOUR }, (_, i) => (
                  <div key={i} style={{ height: HOUR_HEIGHT, borderBottom: '1px solid var(--color-border-subtle)', padding: '4px 6px 0', fontSize: 10, color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>
                    {((START_HOUR + i) % 12 || 12)}{START_HOUR + i < 12 ? 'am' : 'pm'}
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {weekDays.map((day, di) => (
                <div key={di} style={{ position: 'relative', borderLeft: '1px solid var(--color-border-subtle)', minHeight: (END_HOUR - START_HOUR) * HOUR_HEIGHT }}>
                  {Array.from({ length: END_HOUR - START_HOUR }, (_, i) => (
                    <div key={i} style={{ height: HOUR_HEIGHT, borderBottom: '1px solid var(--color-border-subtle)' }} />
                  ))}
                  {eventsForDay(day).map(ev => (
                    <div key={ev._id} onClick={() => openEdit(ev)} style={{
                      position: 'absolute', left: 2, right: 2,
                      top: eventTop(ev), height: eventHeight(ev),
                      background: ev.color || '#0a2540',
                      borderRadius: 6, padding: '3px 6px',
                      cursor: 'pointer', overflow: 'hidden',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                    }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>
                        {new Date(ev.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        ) : (
          // List view
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {events.length === 0 ? (
              <Card><EmptyState icon="calendar_today" title="No events this week" sub="Add your first event" action={<Button icon="add" onClick={openNew}>Add Event</Button>} /></Card>
            ) : events.map(ev => (
              <Card key={ev._id} style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 4, height: 48, borderRadius: 2, background: ev.color || '#0a2540', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)' }}>{ev.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>
                      {new Date(ev.startTime).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} –{' '}
                      {new Date(ev.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    {ev.location && <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>📍 {ev.location}</div>}
                  </div>
                  <Badge text={ev.category} />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(ev)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                    </button>
                    <button onClick={() => handleDelete(ev._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {/* Event Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Event' : 'New Event'}>
        <Input label="Title" value={form.title} onChange={set('title')} placeholder="Event title" required />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="Start Time" type="datetime-local" value={form.startTime} onChange={set('startTime')} required />
          <Input label="End Time" type="datetime-local" value={form.endTime} onChange={set('endTime')} required />
          <Input label="Category" type="select" value={form.category} onChange={set('category')} options={CATEGORIES} />
          <Input label="Recurrence" type="select" value={form.recurrence} onChange={set('recurrence')} options={['none', 'daily', 'weekly', 'monthly']} />
        </div>
        <Input label="Location" value={form.location} onChange={set('location')} placeholder="Room, link, or address" />
        <Input label="Notes" type="textarea" value={form.notes} onChange={set('notes')} placeholder="Additional notes..." />
        <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 8 }}>
          {editing && <Button variant="danger" size="sm" onClick={() => { handleDelete(editing); setModal(false); }}>Delete</Button>}
          <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title.trim()}>
              {saving ? 'Saving…' : editing ? 'Update' : 'Create Event'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
