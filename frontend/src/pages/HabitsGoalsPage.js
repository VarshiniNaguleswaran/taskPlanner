import React, { useEffect, useState, useCallback } from 'react';
import { Card, Button, Modal, Input, Spinner, EmptyState, ProgressBar, Badge } from '../components/ui';
import api from '../utils/api';

const ICONS = ['fitness_center', 'self_improvement', 'menu_book', 'water_drop', 'edit_note', 'bedtime', 'directions_run', 'restaurant', 'music_note', 'code', 'favorite'];
const HABIT_COLORS = ['#0a2540', '#EF4444', '#22C55E', '#6161FF', '#F59E0B', '#994700', '#EC4899'];
const GOAL_CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Finance', 'Social'];

const EMPTY_HABIT = { name: '', description: '', icon: 'star', color: '#0a2540', frequency: 'daily', category: 'Personal' };
const EMPTY_GOAL = { title: '', description: '', category: 'Personal', targetDate: '', priority: 'Medium', color: '#994700', icon: 'flag', notes: '', milestones: [] };

export default function HabitsGoalsPage() {
  const [tab, setTab] = useState('habits');
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [editingGoal, setEditingGoal] = useState(null);
  const [habitForm, setHabitForm] = useState(EMPTY_HABIT);
  const [goalForm, setGoalForm] = useState(EMPTY_GOAL);
  const [newMilestone, setNewMilestone] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [h, g] = await Promise.all([api.get('/habits'), api.get('/goals')]);
    setHabits(h.data); setGoals(g.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const todayStr = new Date().toDateString();

  const isCompletedToday = (habit) =>
    habit.completions?.some(c => new Date(c.date).toDateString() === todayStr && c.completed);

  const toggleHabit = async (id) => {
    await api.post(`/habits/${id}/complete`); fetchAll();
  };

  const deleteHabit = async (id) => { if (!window.confirm('Delete habit?')) return; await api.delete(`/habits/${id}`); fetchAll(); };
  const deleteGoal = async (id) => { if (!window.confirm('Delete goal?')) return; await api.delete(`/goals/${id}`); fetchAll(); };

  const openNewHabit = () => { setEditingHabit(null); setHabitForm(EMPTY_HABIT); setModal('habit'); };
  const openEditHabit = (h) => { setEditingHabit(h._id); setHabitForm({ name: h.name, description: h.description || '', icon: h.icon, color: h.color, frequency: h.frequency, category: h.category }); setModal('habit'); };

  const openNewGoal = () => { setEditingGoal(null); setGoalForm(EMPTY_GOAL); setNewMilestone(''); setModal('goal'); };
  const openEditGoal = (g) => {
    setEditingGoal(g._id);
    setGoalForm({ title: g.title, description: g.description, category: g.category, targetDate: g.targetDate ? g.targetDate.slice(0, 10) : '', priority: g.priority, color: g.color, icon: g.icon, notes: g.notes || '', milestones: g.milestones || [] });
    setModal('goal');
  };

  const saveHabit = async () => {
    if (!habitForm.name.trim()) return;
    setSaving(true);
    try {
      if (editingHabit) await api.put(`/habits/${editingHabit}`, habitForm);
      else await api.post('/habits', habitForm);
      setModal(false); fetchAll();
    } finally { setSaving(false); }
  };

  const saveGoal = async () => {
    if (!goalForm.title.trim()) return;
    setSaving(true);
    try {
      if (editingGoal) await api.put(`/goals/${editingGoal}`, goalForm);
      else await api.post('/goals', goalForm);
      setModal(false); fetchAll();
    } finally { setSaving(false); }
  };

  const toggleMilestone = async (goalId, milestoneId) => {
    const goal = goals.find(g => g._id === goalId);
    const ms = goal.milestones.find(m => m._id === milestoneId);
    await api.put(`/goals/${goalId}/milestones/${milestoneId}`, { completed: !ms.completed });
    fetchAll();
  };

  const addMilestone = () => {
    if (!newMilestone.trim()) return;
    setGoalForm(f => ({ ...f, milestones: [...(f.milestones || []), { title: newMilestone.trim(), completed: false }] }));
    setNewMilestone('');
  };

  const setH = (k) => (e) => setHabitForm(f => ({ ...f, [k]: e.target.value }));
  const setG = (k) => (e) => setGoalForm(f => ({ ...f, [k]: e.target.value }));

  const completedToday = habits.filter(h => isCompletedToday(h)).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', background: 'var(--color-surface-container)', borderRadius: 10, padding: 4, gap: 4 }}>
          {['habits', 'goals'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '7px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: tab === t ? 'var(--color-surface-card)' : 'transparent',
              fontWeight: tab === t ? 700 : 400, fontSize: 13,
              color: tab === t ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
              boxShadow: tab === t ? 'var(--shadow-card)' : 'none',
            }}>
              {t === 'habits' ? '🔁 Habits' : '🎯 Goals'}
            </button>
          ))}
        </div>
        <Button icon="add" onClick={tab === 'habits' ? openNewHabit : openNewGoal}>
          New {tab === 'habits' ? 'Habit' : 'Goal'}
        </Button>
      </div>

      {loading ? <div style={{ textAlign: 'center', paddingTop: 48 }}><Spinner /></div> : (
        tab === 'habits' ? (
          <>
            {/* Summary */}
            <Card glass style={{ padding: 16, display: 'flex', gap: 24, alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-primary)' }}>{completedToday}/{habits.length}</div>
                <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>Done today</div>
              </div>
              <div style={{ flex: 1 }}>
                <ProgressBar value={habits.length ? (completedToday / habits.length) * 100 : 0} color="#22C55E" height={8} />
                <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', marginTop: 4 }}>
                  {habits.length ? Math.round((completedToday / habits.length) * 100) : 0}% completion today
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#6161FF' }}>
                  {Math.max(...habits.map(h => h.currentStreak), 0)}
                </div>
                <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>Best streak</div>
              </div>
            </Card>

            {/* Habits grid */}
            {habits.length === 0 ? (
              <Card><EmptyState icon="track_changes" title="No habits yet" sub="Build powerful daily habits" action={<Button icon="add" onClick={openNewHabit}>Add Habit</Button>} /></Card>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                {habits.map(habit => {
                  const done = isCompletedToday(habit);
                  return (
                    <Card key={habit._id} style={{ padding: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                        <div style={{ width: 42, height: 42, borderRadius: 10, background: habit.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 22, color: habit.color }}>{habit.icon}</span>
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-on-surface)', textDecoration: done ? 'line-through' : 'none' }}>{habit.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>{habit.category}</div>
                        </div>
                        <button onClick={() => openEditHabit(habit)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)', padding: 2 }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 15 }}>more_vert</span>
                        </button>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 700, color: habit.color }}>{habit.currentStreak}</div>
                          <div style={{ fontSize: 10, color: 'var(--color-on-surface-variant)' }}>streak</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-on-surface-variant)' }}>{habit.longestStreak}</div>
                          <div style={{ fontSize: 10, color: 'var(--color-on-surface-variant)' }}>best</div>
                        </div>
                        <button onClick={() => toggleHabit(habit._id)} style={{
                          width: 40, height: 40, borderRadius: '50%', border: `2px solid ${done ? '#22C55E' : 'var(--color-border-subtle)'}`,
                          background: done ? '#22C55E' : 'transparent', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'all 0.2s',
                        }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 20, color: done ? '#fff' : 'var(--color-border-subtle)' }}>check</span>
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          // Goals tab
          goals.length === 0 ? (
            <Card><EmptyState icon="flag" title="No goals yet" sub="Set strategic goals and track your milestones" action={<Button icon="add" onClick={openNewGoal}>Add Goal</Button>} /></Card>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {goals.map(goal => (
                <Card key={goal._id} style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 12, background: goal.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 24, color: goal.color }}>{goal.icon}</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-primary)' }}>{goal.title}</h3>
                        <Badge text={goal.status} />
                        <Badge text={goal.priority} />
                      </div>
                      {goal.description && <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 10 }}>{goal.description}</p>}

                      {/* Progress */}
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>Progress</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: goal.color }}>{goal.progress}%</span>
                        </div>
                        <ProgressBar value={goal.progress} color={goal.color} height={8} />
                      </div>

                      {/* Milestones */}
                      {goal.milestones?.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {goal.milestones.map(ms => (
                            <div key={ms._id} onClick={() => toggleMilestone(goal._id, ms._id)} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '4px 0' }}>
                              <div style={{
                                width: 18, height: 18, borderRadius: 4, border: `2px solid ${ms.completed ? '#22C55E' : 'var(--color-border-subtle)'}`,
                                background: ms.completed ? '#22C55E' : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                              }}>
                                {ms.completed && <span className="material-symbols-outlined" style={{ fontSize: 12, color: '#fff' }}>check</span>}
                              </div>
                              <span style={{ fontSize: 12, color: ms.completed ? 'var(--color-on-surface-variant)' : 'var(--color-on-surface)', textDecoration: ms.completed ? 'line-through' : 'none' }}>
                                {ms.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      {goal.targetDate && (
                        <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>
                          Due {new Date(goal.targetDate).toLocaleDateString()}
                        </span>
                      )}
                      <button onClick={() => openEditGoal(goal)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                      </button>
                      <button onClick={() => deleteGoal(goal._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        )
      )}

      {/* Habit Modal */}
      <Modal open={modal === 'habit'} onClose={() => setModal(false)} title={editingHabit ? 'Edit Habit' : 'New Habit'}>
        <Input label="Habit Name" value={habitForm.name} onChange={setH('name')} placeholder="e.g. Morning workout" required />
        <Input label="Description" type="textarea" value={habitForm.description} onChange={setH('description')} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="Frequency" type="select" value={habitForm.frequency} onChange={setH('frequency')} options={['daily', 'weekly', 'custom']} />
          <Input label="Category" value={habitForm.category} onChange={setH('category')} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: 8 }}>Icon</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ICONS.map(ic => (
              <button key={ic} onClick={() => setHabitForm(f => ({ ...f, icon: ic }))} style={{
                width: 36, height: 36, borderRadius: 8, border: `2px solid ${habitForm.icon === ic ? 'var(--color-secondary-container)' : 'var(--color-border-subtle)'}`,
                background: habitForm.icon === ic ? '#fb780015' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: habitForm.color }}>{ic}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: 8 }}>Color</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {HABIT_COLORS.map(c => (
              <button key={c} onClick={() => setHabitForm(f => ({ ...f, color: c }))} style={{
                width: 28, height: 28, borderRadius: '50%', background: c, border: `3px solid ${habitForm.color === c ? 'var(--color-on-surface)' : 'transparent'}`, cursor: 'pointer',
              }} />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          {editingHabit && <Button variant="danger" size="sm" onClick={() => { deleteHabit(editingHabit); setModal(false); }}>Delete</Button>}
          <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
          <Button onClick={saveHabit} disabled={saving}>{saving ? 'Saving…' : editingHabit ? 'Update' : 'Create'}</Button>
        </div>
      </Modal>

      {/* Goal Modal */}
      <Modal open={modal === 'goal'} onClose={() => setModal(false)} title={editingGoal ? 'Edit Goal' : 'New Goal'} width={560}>
        <Input label="Goal Title" value={goalForm.title} onChange={setG('title')} placeholder="e.g. Run a half marathon" required />
        <Input label="Description" type="textarea" value={goalForm.description} onChange={setG('description')} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="Category" type="select" value={goalForm.category} onChange={setG('category')} options={GOAL_CATEGORIES} />
          <Input label="Priority" type="select" value={goalForm.priority} onChange={setG('priority')} options={['Low', 'Medium', 'High']} />
          <Input label="Target Date" type="date" value={goalForm.targetDate} onChange={setG('targetDate')} />
          <Input label="Status" type="select" value={goalForm.status || 'active'} onChange={setG('status')} options={['active', 'completed', 'on-hold', 'cancelled']} />
        </div>

        {/* Milestones */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: 8 }}>Milestones</label>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input value={newMilestone} onChange={e => setNewMilestone(e.target.value)} onKeyDown={e => e.key === 'Enter' && addMilestone()} placeholder="Add a milestone..." style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: '1px solid var(--color-border-subtle)', fontSize: 12, outline: 'none' }} />
            <Button size="sm" onClick={addMilestone} icon="add">Add</Button>
          </div>
          {goalForm.milestones?.map((ms, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--color-on-surface-variant)' }}>drag_indicator</span>
              <span style={{ flex: 1, fontSize: 12 }}>{ms.title}</span>
              <button onClick={() => setGoalForm(f => ({ ...f, milestones: f.milestones.filter((_, j) => j !== i) }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          {editingGoal && <Button variant="danger" size="sm" onClick={() => { deleteGoal(editingGoal); setModal(false); }}>Delete</Button>}
          <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
          <Button onClick={saveGoal} disabled={saving}>{saving ? 'Saving…' : editingGoal ? 'Update' : 'Create Goal'}</Button>
        </div>
      </Modal>
    </div>
  );
}
