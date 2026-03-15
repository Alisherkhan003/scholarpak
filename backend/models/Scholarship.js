const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  provider: { type: String, required: true, trim: true },
  providerLogo: { type: String, default: '' },
  type: {
    type: String,
    enum: ['domestic', 'international'],
    required: true
  },
  country: { type: String, required: true },
  targetCountry: { type: String, default: 'Pakistan' },
  description: { type: String, required: true },
  fundingType: {
    type: String,
    enum: ['full', 'partial', 'stipend', 'tuition-only'],
    required: true
  },
  amount: {
    type: String,
    default: 'Varies'
  },
  currency: { type: String, default: 'PKR' },
  fields: [{ type: String }],
  level: [{
    type: String,
    enum: ['undergraduate', 'postgraduate', 'phd', 'diploma', 'all']
  }],
  eligibility: {
    minCGPA: { type: Number, default: 0 },
    maxCGPA: { type: Number, default: 4.0 },
    nationality: [{ type: String }],
    incomeLimit: { type: Number },
    gender: { type: String, enum: ['any', 'male', 'female'], default: 'any' },
    age: { min: Number, max: Number },
    otherRequirements: [{ type: String }]
  },
  deadline: { type: Date },
  applicationUrl: { type: String, required: true },
  applicationProcess: [{ type: String }],
  requiredDocuments: [{ type: String }],
  benefits: [{ type: String }],
  universities: [{ type: String }],
  tags: [{ type: String }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 },
  applicationCount: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

scholarshipSchema.index({ name: 'text', description: 'text', provider: 'text' });
scholarshipSchema.index({ type: 1, 'eligibility.minCGPA': 1, deadline: 1 });
scholarshipSchema.index({ fields: 1, level: 1 });

module.exports = mongoose.model('Scholarship', scholarshipSchema);
