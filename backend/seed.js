require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Task = require('./models/Task');
const Schedule = require('./models/Schedule');
const Habit = require('./models/Habit');
const Goal = require('./models/Goal');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/workforceos';

const categories = ['Work', 'Personal', 'Health', 'Learning', 'Social'];
const statuses = ['Todo', 'In Progress', 'Review', 'Done', 'Blocked'];
const priorities = ['Low', 'Medium', 'High', 'Critical'];

function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function daysFromNow(n) { return new Date(Date.now() + n * 24 * 60 * 60 * 1000); }

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clean slate
  await Promise.all([
    User.deleteMany({}), Task.deleteMany({}),
    Schedule.deleteMany({}), Habit.deleteMany({}), Goal.deleteMany({}),
  ]);

  // Demo user
  const password = await bcrypt.hash('password123', 10);
  const user = await User.create({
    name: 'Alex Rivers',
    email: 'alex@workforceos.com',
    password,
    role: 'Operations Manager',
    department: 'Operations',
  });
  console.log('Created demo user: alex@workforceos.com / password123');

  // Tasks
  const taskData = [
    { title: 'Q3 Strategy Review', status: 'In Progress', priority: 'Critical', category: 'Work', dueDate: daysFromNow(2), estimatedHours: 4 },
    { title: 'Update team onboarding docs', status: 'Todo', priority: 'High', category: 'Work', dueDate: daysFromNow(5) },
    { title: 'Prepare board presentation', status: 'Review', priority: 'High', category: 'Work', dueDate: daysFromNow(1) },
    { title: 'Morning workout routine', status: 'Done', priority: 'Medium', category: 'Health', completedAt: new Date(), actualHours: 1 },
    { title: 'Read "Atomic Habits"', status: 'In Progress', priority: 'Low', category: 'Learning', estimatedHours: 3 },
    { title: 'Budget review for Q4', status: 'Todo', priority: 'High', category: 'Work', dueDate: daysFromNow(7) },
    { title: 'Schedule team retrospective', status: 'Done', priority: 'Medium', category: 'Work', completedAt: daysFromNow(-1) },
    { title: 'Meditate 15 minutes', status: 'Done', priority: 'Low', category: 'Health', completedAt: new Date() },
    { title: 'Review vendor contracts', status: 'Blocked', priority: 'Critical', category: 'Work', dueDate: daysFromNow(-1) },
    { title: 'Plan team offsite', status: 'In Progress', priority: 'Medium', category: 'Work', dueDate: daysFromNow(14) },
    { title: 'Complete online course module 3', status: 'Todo', priority: 'Low', category: 'Learning' },
    { title: 'Call client re: renewal', status: 'Todo', priority: 'High', category: 'Work', dueDate: daysFromNow(3) },
  ];
  await Task.insertMany(taskData.map((t) => ({ ...t, user: user._id })));

  // Schedule events
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const scheduleData = [
    { title: 'Daily Standup', category: 'Work', startTime: new Date(today.getTime() + 9 * 3600000), endTime: new Date(today.getTime() + 9.5 * 3600000), color: '#0a2540', recurrence: 'daily' },
    { title: 'Deep Work Block', category: 'Work', startTime: new Date(today.getTime() + 10 * 3600000), endTime: new Date(today.getTime() + 12 * 3600000), color: '#994700' },
    { title: 'Lunch Break', category: 'Personal', startTime: new Date(today.getTime() + 12 * 3600000), endTime: new Date(today.getTime() + 13 * 3600000), color: '#22C55E' },
    { title: 'Board Meeting', category: 'Work', startTime: new Date(today.getTime() + 14 * 3600000), endTime: new Date(today.getTime() + 16 * 3600000), color: '#0a2540' },
    { title: 'Gym Session', category: 'Health', startTime: new Date(today.getTime() + 17.5 * 3600000), endTime: new Date(today.getTime() + 18.5 * 3600000), color: '#EF4444' },
    { title: '1:1 with Team Lead', category: 'Work', startTime: new Date(today.getTime() + 25 * 3600000), endTime: new Date(today.getTime() + 26 * 3600000), color: '#6161FF' },
  ];
  await Schedule.insertMany(scheduleData.map((s) => ({ ...s, user: user._id })));

  // Habits
  const habitData = [
    { name: 'Morning Workout', icon: 'fitness_center', color: '#EF4444', currentStreak: 12, longestStreak: 21, category: 'Health' },
    { name: 'Meditation', icon: 'self_improvement', color: '#6161FF', currentStreak: 7, longestStreak: 30, category: 'Health' },
    { name: 'Read 30 min', icon: 'menu_book', color: '#994700', currentStreak: 5, longestStreak: 14, category: 'Learning' },
    { name: 'Drink 8 glasses water', icon: 'water_drop', color: '#0a2540', currentStreak: 3, longestStreak: 10, category: 'Health' },
    { name: 'Journal entry', icon: 'edit_note', color: '#22C55E', currentStreak: 20, longestStreak: 20, category: 'Personal' },
  ];
  await Habit.insertMany(habitData.map((h) => ({ ...h, user: user._id })));

  // Goals
  const goalData = [
    {
      title: 'Complete Leadership Certification',
      description: 'Earn the PMP certification by Q4',
      category: 'Learning',
      progress: 65,
      targetDate: daysFromNow(90),
      priority: 'High',
      color: '#0a2540',
      icon: 'school',
      milestones: [
        { title: 'Complete study guide chapter 1-5', completed: true },
        { title: 'Complete study guide chapter 6-10', completed: true },
        { title: 'Pass mock exam 1', completed: true },
        { title: 'Pass mock exam 2', completed: false },
        { title: 'Register for official exam', completed: false },
        { title: 'Take and pass exam', completed: false },
      ],
    },
    {
      title: 'Run a Half Marathon',
      description: 'Complete 21km race in under 2.5 hours',
      category: 'Health',
      progress: 40,
      targetDate: daysFromNow(120),
      priority: 'Medium',
      color: '#EF4444',
      icon: 'directions_run',
      milestones: [
        { title: 'Run 5km without stopping', completed: true },
        { title: 'Run 10km', completed: true },
        { title: 'Run 15km', completed: false },
        { title: 'Complete 21km race', completed: false },
      ],
    },
    {
      title: 'Launch Side Project',
      description: 'Ship MVP of personal productivity app',
      category: 'Work',
      progress: 80,
      targetDate: daysFromNow(30),
      priority: 'High',
      color: '#994700',
      icon: 'rocket_launch',
      milestones: [
        { title: 'Define product requirements', completed: true },
        { title: 'Design UI mockups', completed: true },
        { title: 'Build backend API', completed: true },
        { title: 'Build frontend', completed: true },
        { title: 'User testing', completed: false },
        { title: 'Launch', completed: false },
      ],
    },
  ];
  await Goal.insertMany(goalData.map((g) => ({ ...g, user: user._id })));

  console.log('✅ Seed complete!');
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
