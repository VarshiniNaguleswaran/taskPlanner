const router = require('express').Router();
const auth = require('../middleware/auth');
const Habit = require('../models/Habit');

// GET /api/habits
router.get('/', auth, async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id, isActive: true }).sort({ createdAt: -1 });
    res.json(habits);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/habits
router.post('/', auth, async (req, res) => {
  try {
    const habit = await Habit.create({ ...req.body, user: req.user._id });
    res.status(201).json(habit);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/habits/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    res.json(habit);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/habits/:id/complete  — mark today as done
router.post('/:id/complete', auth, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = habit.completions.find(
      (c) => new Date(c.date).toDateString() === today.toDateString()
    );
    if (existing) {
      existing.completed = !existing.completed;
    } else {
      habit.completions.push({ date: today, completed: true });
    }

    // Recalculate streak
    let streak = 0;
    const sorted = [...habit.completions]
      .filter((c) => c.completed)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let prev = new Date();
    prev.setHours(0, 0, 0, 0);
    for (const c of sorted) {
      const d = new Date(c.date);
      d.setHours(0, 0, 0, 0);
      const diff = Math.round((prev - d) / (1000 * 60 * 60 * 24));
      if (diff <= 1) { streak++; prev = d; }
      else break;
    }
    habit.currentStreak = streak;
    if (streak > habit.longestStreak) habit.longestStreak = streak;

    await habit.save();
    res.json(habit);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/habits/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isActive: false }
    );
    res.json({ message: 'Habit archived' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
