const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
  dueDate: { type: Date },
}, { _id: true });

const goalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'Personal' },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  targetDate: { type: Date },
  status: { type: String, enum: ['active', 'completed', 'on-hold', 'cancelled'], default: 'active' },
  milestones: [milestoneSchema],
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  color: { type: String, default: '#994700' },
  icon: { type: String, default: 'flag' },
  notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);
