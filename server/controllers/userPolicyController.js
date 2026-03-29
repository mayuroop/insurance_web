const UserPolicy = require('../models/UserPolicy');
const Policy = require('../models/Policy');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const User = require('../models/User');

// Helper: auto-assign an agent (round-robin / least-loaded)
const autoAssignAgent = async () => {
  const agents = await User.find({ role: 'agent' }).select('_id name');
  if (agents.length === 0) return null;

  // Count active policies per agent
  const agentLoads = await UserPolicy.aggregate([
    { $match: { agentId: { $in: agents.map(a => a._id) }, status: 'active' } },
    { $group: { _id: '$agentId', count: { $sum: 1 } } }
  ]);
  const loadMap = agentLoads.reduce((m, a) => { m[a._id.toString()] = a.count; return m; }, {});

  // Pick the agent with fewest clients (round-robin load balancing)
  let minLoad = Infinity;
  let chosen = agents[0];
  for (const agent of agents) {
    const load = loadMap[agent._id.toString()] || 0;
    if (load < minLoad) { minLoad = load; chosen = agent; }
  }
  return chosen;
};

// @desc    Get user's policies
// @route   GET /api/user-policies
exports.getUserPolicies = async (req, res) => {
  try {
    const query = req.user.role === 'agent'
      ? { agentId: req.user._id }
      : { userId: req.user._id };

    const policies = await UserPolicy.find(query)
      .populate('policyId')
      .populate('userId', 'name email phone')
      .populate('agentId', 'name email')
      .sort({ createdAt: -1 });

    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user policy
// @route   GET /api/user-policies/:id
exports.getUserPolicy = async (req, res) => {
  try {
    const policy = await UserPolicy.findById(req.params.id)
      .populate('policyId')
      .populate('userId', 'name email phone')
      .populate('agentId', 'name email');

    if (!policy) return res.status(404).json({ message: 'Policy not found' });

    // Verify ownership
    if (req.user.role === 'customer' && policy.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Purchase policy
// @route   POST /api/user-policies/purchase
exports.purchasePolicy = async (req, res) => {
  try {
    const { policyId, premiumAmount, premiumFrequency, paymentMethod, nominees } = req.body;

    const policy = await Policy.findById(policyId);
    if (!policy) return res.status(404).json({ message: 'Policy not found' });

    // Auto-assign an agent to this customer
    const assignedAgent = await autoAssignAgent();

    // Calculate end date
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + policy.duration);

    // Calculate next premium date
    const nextPremiumDate = new Date();
    if (premiumFrequency === 'monthly') nextPremiumDate.setMonth(nextPremiumDate.getMonth() + 1);
    else if (premiumFrequency === 'quarterly') nextPremiumDate.setMonth(nextPremiumDate.getMonth() + 3);
    else nextPremiumDate.setFullYear(nextPremiumDate.getFullYear() + 1);

    const userPolicy = await UserPolicy.create({
      userId: req.user._id,
      policyId,
      agentId: assignedAgent ? assignedAgent._id : undefined,
      premiumAmount: premiumAmount || policy.premium.baseAmount,
      premiumFrequency: premiumFrequency || policy.premium.frequency,
      nextPremiumDate,
      startDate,
      endDate,
      coverageAmount: policy.coverage,
      nominees: nominees || []
    });

    // Create payment record
    const payment = await Payment.create({
      userId: req.user._id,
      userPolicyId: userPolicy._id,
      amount: premiumAmount || policy.premium.baseAmount,
      method: paymentMethod || 'card',
      status: 'completed',
      description: `Premium payment for ${policy.name}`
    });

    // Update policy payment history
    userPolicy.paymentHistory.push({
      amount: payment.amount,
      date: new Date(),
      transactionId: payment.transactionId,
      status: 'completed'
    });
    await userPolicy.save();

    // Increment policy popularity
    policy.popularity = (policy.popularity || 0) + 1;
    await policy.save();

    // Send notification to the customer
    await Notification.create({
      userId: req.user._id,
      title: 'Policy Purchased! 🎉',
      message: `You have successfully purchased "${policy.name}". Your policy number is ${userPolicy.policyNumber}.${assignedAgent ? ` Your assigned agent is ${assignedAgent.name}.` : ''}`,
      type: 'policy_update',
      icon: 'shield-check',
      link: `/dashboard/policies`
    });

    // Send notification to the assigned agent
    if (assignedAgent) {
      await Notification.create({
        userId: assignedAgent._id,
        title: 'New Client! 🎉',
        message: `${req.user.name} just purchased "${policy.name}" (${userPolicy.policyNumber}). They have been assigned to you.`,
        type: 'policy_update',
        icon: 'user-plus',
        link: `/dashboard/clients`
      });
    }

    const populated = await UserPolicy.findById(userPolicy._id)
      .populate('policyId')
      .populate('userId', 'name email')
      .populate('agentId', 'name email');

    res.status(201).json({ userPolicy: populated, payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all policies for admin
// @route   GET /api/user-policies/all
exports.getAllUserPolicies = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const total = await UserPolicy.countDocuments(query);
    const policies = await UserPolicy.find(query)
      .populate('policyId')
      .populate('userId', 'name email phone')
      .populate('agentId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ policies, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
