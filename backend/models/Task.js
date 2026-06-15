const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Todo', 'In Progress', 'Review', 'Done', 'Blocked'],
    default: 'Todo',
  },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  category: { type: String, default: 'General', trim: true },
  dueDate: { type: Date },
  completedAt: { type: Date },
  tags: [{ type: String }],
  estimatedHours: { type: Number, default: 0 },
  actualHours: { type: Number, default: 0 },
  isRecurring: { type: Boolean, default: false },
  recurrencePattern: { type: String, enum: ['daily', 'weekly', 'monthly', ''], default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
