const Payment = require('../models/Payment');
const UserPolicy = require('../models/UserPolicy');

// @desc    Process payment
// @route   POST /api/payments/process
exports.processPayment = async (req, res) => {
  try {
    const { userPolicyId, amount, method, cardLast4 } = req.body;

    // Simulate payment processing (2 second delay feel)
    const payment = await Payment.create({
      userId: req.user._id,
      userPolicyId,
      amount,
      method: method || 'card',
      status: 'completed',
      cardLast4: cardLast4 || '4242',
      receiptEmail: req.user.email,
      description: 'Premium payment'
    });

    // Update user policy payment history if applicable
    if (userPolicyId) {
      const userPolicy = await UserPolicy.findById(userPolicyId);
      if (userPolicy) {
        userPolicy.paymentHistory.push({
          amount: payment.amount,
          date: new Date(),
          transactionId: payment.transactionId,
          status: 'completed'
        });

        // Update next premium date
        const nextDate = new Date(userPolicy.nextPremiumDate);
        if (userPolicy.premiumFrequency === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);
        else if (userPolicy.premiumFrequency === 'quarterly') nextDate.setMonth(nextDate.getMonth() + 3);
        else nextDate.setFullYear(nextDate.getFullYear() + 1);
        userPolicy.nextPremiumDate = nextDate;

        await userPolicy.save();
      }
    }

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
exports.getPaymentHistory = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const { page = 1, limit = 20 } = req.query;

    const total = await Payment.countDocuments(query);
    const payments = await Payment.find(query)
      .populate('userPolicyId')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ payments, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get invoice
// @route   GET /api/payments/invoice/:id
exports.getInvoice = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('userId', 'name email phone address')
      .populate({
        path: 'userPolicyId',
        populate: { path: 'policyId', select: 'name category provider' }
      });

    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    if (req.user.role !== 'admin' && payment.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({
      invoice: {
        number: payment.invoice.number,
        date: payment.createdAt,
        transactionId: payment.transactionId,
        customer: payment.userId,
        policy: payment.userPolicyId?.policyId,
        amount: payment.amount,
        method: payment.method,
        status: payment.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
