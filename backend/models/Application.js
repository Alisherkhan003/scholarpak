const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scholarship: { type: mongoose.Schema.Types.ObjectId, ref: 'Scholarship', required: true },
  status: {
    type: String,
    enum: ['planning', 'in-progress', 'submitted', 'accepted', 'rejected', 'waitlisted'],
    default: 'planning'
  },
  checklist: [{
    task: { type: String, required: true },
    completed: { type: Boolean, default: false },
    completedAt: Date
  }],
  notes: { type: String, default: '' },
  appliedAt: Date,
  deadline: Date
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
