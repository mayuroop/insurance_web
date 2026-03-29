const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  userPolicyId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserPolicy', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  claimNumber: { type: String, unique: true },
  claimType: {
    type: String,
    required: true,
    enum: ['hospitalization', 'accident', 'death', 'theft', 'damage', 'natural_disaster', 'other']
  },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  documents: [{
    name: { type: String },
    url: { type: String },
    type: { type: String },
    uploadedAt: { type: Date, default: Date.now }
  }],
  status: {
    type: String,
    enum: ['submitted', 'under_review', 'approved', 'rejected', 'settled'],
    default: 'submitted'
  },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewNotes: { type: String, default: '' },
  approvedAmount: { type: Number },
  submittedAt: { type: Date, default: Date.now },
  resolvedAt: { type: Date },
  timeline: [{
    status: { type: String },
    note: { type: String },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

claimSchema.pre('save', function(next) {
  if (!this.claimNumber) {
    this.claimNumber = 'CLM-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

claimSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Claim', claimSchema);
