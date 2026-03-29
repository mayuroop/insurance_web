const mongoose = require('mongoose');

const userPolicySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Policy', required: true },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  policyNumber: { type: String, unique: true },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled', 'pending'],
    default: 'active'
  },
  premiumAmount: { type: Number, required: true },
  premiumFrequency: { type: String, enum: ['monthly', 'quarterly', 'yearly'], default: 'monthly' },
  nextPremiumDate: { type: Date },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  coverageAmount: { type: Number },
  nominees: [{
    name: { type: String },
    relation: { type: String },
    percentage: { type: Number }
  }],
  documents: [{
    name: { type: String },
    url: { type: String },
    uploadedAt: { type: Date, default: Date.now }
  }],
  paymentHistory: [{
    amount: { type: Number },
    date: { type: Date },
    transactionId: { type: String },
    status: { type: String }
  }]
}, { timestamps: true });

userPolicySchema.pre('save', function(next) {
  if (!this.policyNumber) {
    this.policyNumber = 'INS-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

userPolicySchema.index({ userId: 1, status: 1 });
userPolicySchema.index({ agentId: 1 });

module.exports = mongoose.model('UserPolicy', userPolicySchema);
