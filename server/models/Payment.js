const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userPolicyId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserPolicy' },
  amount: { type: Number, required: true },
  method: {
    type: String,
    enum: ['card', 'upi', 'netbanking', 'wallet'],
    default: 'card'
  },
  transactionId: { type: String, unique: true },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  description: { type: String, default: '' },
  invoice: {
    number: { type: String },
    url: { type: String }
  },
  cardLast4: { type: String },
  receiptEmail: { type: String }
}, { timestamps: true });

paymentSchema.pre('save', function(next) {
  if (!this.transactionId) {
    this.transactionId = 'TXN-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
  }
  if (!this.invoice.number) {
    this.invoice.number = 'INV-' + Date.now().toString(36).toUpperCase();
  }
  next();
});

paymentSchema.index({ userId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
