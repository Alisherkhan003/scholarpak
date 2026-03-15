const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, minlength: 6, select: false },
  googleId: { type: String, sparse: true },
  avatar: { type: String, default: '' },
  profile: {
    university: { type: String, default: '' },
    field: { type: String, default: '' },
    level: { type: String, enum: ['undergraduate','postgraduate','phd','diploma',''], default: '' },
    cgpa: { type: Number, min: 0, max: 4.0 },
    city: { type: String, default: '' },
    gender: { type: String, enum: ['male','female','other',''], default: '' },
    age: { type: Number }
  },
  savedScholarships: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Scholarship' }],
  notifications: { type: Boolean, default: true },
  emailNotifications: { type: Boolean, default: true },
  whatsappNotifications: { type: Boolean, default: false },
  whatsappNumber: { type: String, default: '' },
  role: { type: String, enum: ['user','admin'], default: 'user' },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
