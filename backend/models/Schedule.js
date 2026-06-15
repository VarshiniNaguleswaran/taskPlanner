const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: {
    type: String,
    enum: ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Other'],
    default: 'Work',
  },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  isAllDay: { type: Boolean, default: false },
  color: { type: String, default: '#0a2540' },
  location: { type: String, default: '' },
  recurrence: { type: String, enum: ['none', 'daily', 'weekly', 'monthly'], default: 'none' },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  reminder: { type: Number, default: 15 }, // minutes before
  notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Schedule', scheduleSchema);
