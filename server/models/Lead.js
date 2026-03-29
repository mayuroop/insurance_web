const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, required: true },
  source: {
    type: String,
    enum: ['referral', 'website', 'cold_call', 'social_media', 'walk_in', 'other'],
    default: 'other'
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'interested', 'negotiation', 'converted', 'lost'],
    default: 'new'
  },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  policyInterest: { type: String, default: '' },
  estimatedValue: { type: Number, default: 0 },
  notes: [{
    content: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  followUpDate: { type: Date },
  lastContactedAt: { type: Date },
  convertedAt: { type: Date },
  tags: [{ type: String }]
}, { timestamps: true });

leadSchema.index({ agentId: 1, status: 1 });
leadSchema.index({ followUpDate: 1 });

module.exports = mongoose.model('Lead', leadSchema);
