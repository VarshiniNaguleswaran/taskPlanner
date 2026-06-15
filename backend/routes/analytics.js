const router = require('express').Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const Schedule = require('../models/Schedule');
const Habit = require('../models/Habit');
const Goal = require('../models/Goal');

// GET /api/analytics/dashboard  — all KPIs for dashboard
router.get('/dashboard', auth, async (req, res) => {
  try {
    const uid = req.user._id;
    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const [
      totalTasks, doneTasks, inProgressTasks,
      overdueCount, weekCompleted,
      totalHabits, activeGoals,
      completedGoals, scheduleThisWeek,
      tasksByCategory, tasksByPriority,
      dailyCompletion,
    ] = await Promise.all([
      Task.countDocuments({ user: uid }),
      Task.countDocuments({ user: uid, status: 'Done' }),
      Task.countDocuments({ user: uid, status: 'In Progress' }),
      Task.countDocuments({ user: uid, status: { $ne: 'Done' }, dueDate: { $lt: now } }),
      Task.countDocuments({ user: uid, status: 'Done', completedAt: { $gte: weekAgo } }),
      Habit.countDocuments({ user: uid, isActive: true }),
      Goal.countDocuments({ user: uid, status: 'active' }),
      Goal.countDocuments({ user: uid, status: 'completed' }),
      Schedule.countDocuments({ user: uid, startTime: { $gte: weekAgo, $lte: now } }),
      Task.aggregate([
        { $match: { user: uid } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Task.aggregate([
        { $match: { user: uid } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { user: uid, completedAt: { $gte: monthAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const completionRate = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

    res.json({
      kpis: {
        totalTasks, doneTasks, inProgressTasks, overdueCount,
        weekCompleted, completionRate, totalHabits,
        activeGoals, completedGoals, scheduleThisWeek,
      },
      charts: { tasksByCategory, tasksByPriority, dailyCompletion },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/productivity  — detailed weekly/monthly stats
router.get('/productivity', auth, async (req, res) => {
  try {
    const uid = req.user._id;
    const { range = '30d' } = req.query;
    const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [taskTrend, habitCompletionRate, hoursByCategory] = await Promise.all([
      Task.aggregate([
        { $match: { user: uid, createdAt: { $gte: since } } },
        {
          $group: {
            _id: {
              week: { $week: '$createdAt' },
              year: { $year: '$createdAt' },
            },
            created: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.week': 1 } },
      ]),
      Habit.aggregate([
        { $match: { user: uid, isActive: true } },
        { $unwind: '$completions' },
        { $match: { 'completions.date': { $gte: since }, 'completions.completed': true } },
        { $group: { _id: null, total: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { user: uid, status: 'Done', actualHours: { $gt: 0 } } },
        { $group: { _id: '$category', hours: { $sum: '$actualHours' } } },
        { $sort: { hours: -1 } },
      ]),
    ]);

    res.json({ taskTrend, habitCompletionRate: habitCompletionRate[0]?.total || 0, hoursByCategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
