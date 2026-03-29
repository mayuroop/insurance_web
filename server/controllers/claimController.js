const Claim = require('../models/Claim');
const UserPolicy = require('../models/UserPolicy');
const Notification = require('../models/Notification');

// @desc    File a claim
// @route   POST /api/claims
exports.fileClaim = async (req, res) => {
  try {
    const { userPolicyId, claimType, description, amount } = req.body;

    const userPolicy = await UserPolicy.findById(userPolicyId).populate('policyId');
    if (!userPolicy) return res.status(404).json({ message: 'Policy not found' });
    if (userPolicy.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (userPolicy.status !== 'active') {
      return res.status(400).json({ message: 'Can only file claims on active policies' });
    }

    const claim = await Claim.create({
      userPolicyId,
      userId: req.user._id,
      claimType,
      description,
      amount,
      timeline: [{ status: 'submitted', note: 'Claim submitted for review', updatedBy: req.user._id }]
    });

    await Notification.create({
      userId: req.user._id,
      title: 'Claim Submitted',
      message: `Your claim ${claim.claimNumber} for ₹${amount.toLocaleString()} has been submitted for review.`,
      type: 'claim_update',
      icon: 'file-text',
      link: `/dashboard/claims/${claim._id}`
    });

    res.status(201).json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get claims
// @route   GET /api/claims
exports.getClaims = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let query = {};

    if (req.user.role === 'customer') {
      query.userId = req.user._id;
    }
    if (status) query.status = status;

    const total = await Claim.countDocuments(query);
    const claims = await Claim.find(query)
      .populate({
        path: 'userPolicyId',
        populate: { path: 'policyId', select: 'name category' }
      })
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ submittedAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ claims, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update claim status (admin)
// @route   PUT /api/claims/:id/status
exports.updateClaimStatus = async (req, res) => {
  try {
    const { status, reviewNotes, approvedAmount } = req.body;
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    claim.status = status;
    claim.reviewedBy = req.user._id;
    if (reviewNotes) claim.reviewNotes = reviewNotes;
    if (approvedAmount) claim.approvedAmount = approvedAmount;
    if (['approved', 'rejected', 'settled'].includes(status)) {
      claim.resolvedAt = new Date();
    }

    claim.timeline.push({
      status,
      note: reviewNotes || `Claim ${status}`,
      updatedBy: req.user._id
    });

    await claim.save();

    // Notify user
    const statusMessages = {
      under_review: 'Your claim is now under review.',
      approved: `Your claim has been approved for ₹${(approvedAmount || claim.amount).toLocaleString()}.`,
      rejected: `Your claim has been rejected. ${reviewNotes || ''}`,
      settled: 'Your claim has been settled. Payment will be processed shortly.'
    };

    await Notification.create({
      userId: claim.userId,
      title: `Claim ${status.replace('_', ' ').toUpperCase()}`,
      message: statusMessages[status] || `Claim ${claim.claimNumber} status updated to ${status}.`,
      type: 'claim_update',
      icon: status === 'approved' ? 'check-circle' : status === 'rejected' ? 'x-circle' : 'clock',
      link: `/dashboard/claims/${claim._id}`
    });

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single claim
// @route   GET /api/claims/:id
exports.getClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate({
        path: 'userPolicyId',
        populate: { path: 'policyId' }
      })
      .populate('userId', 'name email phone')
      .populate('reviewedBy', 'name')
      .populate('timeline.updatedBy', 'name');

    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    if (req.user.role === 'customer' && claim.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
