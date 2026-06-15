const mongoose = require('mongoose');

const completionSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  completed: { type: Boolean, default: false },
  notes: { type: String, default: '' },
}, { _id: false });

const habitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'star' },
  color: { type: String, default: '#0a2540' },
  frequency: { type: String, enum: ['daily', 'weekly', 'custom'], default: 'daily' },
  targetDays: [{ type: Number, min: 0, max: 6 }], // 0=Sun, 6=Sat
  targetCount: { type: Number, default: 1 },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  completions: [completionSchema],
  category: { type: String, default: 'General' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Habit', habitSchema);
