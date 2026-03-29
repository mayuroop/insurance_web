const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['Health', 'Life', 'Vehicle', 'Property', 'Travel']
  },
  description: { type: String, required: true },
  shortDescription: { type: String, default: '' },
  features: [{ type: String }],
  premium: {
    baseAmount: { type: Number, required: true },
    frequency: { type: String, enum: ['monthly', 'quarterly', 'yearly'], default: 'monthly' }
  },
  coverage: { type: Number, required: true },
  duration: { type: Number, required: true, default: 12 }, // months
  minAge: { type: Number, default: 18 },
  maxAge: { type: Number, default: 65 },
  provider: { type: String, required: true },
  icon: { type: String, default: '' },
  color: { type: String, default: '#3B82F6' },
  termsDocument: { type: String, default: '' },
  popularity: { type: Number, default: 0 },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

policySchema.index({ category: 1, isActive: 1 });
policySchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Policy', policySchema);
