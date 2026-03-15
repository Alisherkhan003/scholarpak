const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scholarship: { type: mongoose.Schema.Types.ObjectId, ref: 'Scholarship', required: true },
  alertDate: { type: Date, required: true },
  message: { type: String, default: '' },
  type: {
    type: String,
    enum: ['custom', 'deadline-30', 'deadline-7', 'deadline-1'],
    default: 'custom'
  },
  sent: { type: Boolean, default: false },
  dismissed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
