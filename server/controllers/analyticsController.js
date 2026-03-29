const User = require('../models/User');
const Policy = require('../models/Policy');
const UserPolicy = require('../models/UserPolicy');
const Claim = require('../models/Claim');
const Payment = require('../models/Payment');
const Lead = require('../models/Lead');
const Notification = require('../models/Notification');

// @desc    Get dashboard stats
// @route   GET /api/analytics/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const { role } = req.user;

    if (role === 'admin') {
      const [totalUsers, totalPolicies, activePolicies, totalClaims, pendingClaims, totalRevenue, recentPayments] = await Promise.all([
        User.countDocuments(),
        Policy.countDocuments({ isActive: true }),
        UserPolicy.countDocuments({ status: 'active' }),
        Claim.countDocuments(),
        Claim.countDocuments({ status: { $in: ['submitted', 'under_review'] } }),
        Payment.aggregate([
          { $match: { status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        Payment.find({ status: 'completed' }).sort({ createdAt: -1 }).limit(5).populate('userId', 'name email')
      ]);

      const usersByRole = await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);

      const claimsByStatus = await Claim.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      // Monthly revenue for last 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      const monthlyRevenue = await Payment.aggregate([
        { $match: { status: 'completed', createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      return res.json({
        totalUsers,
        totalPolicies,
        activePolicies,
        totalClaims,
        pendingClaims,
        totalRevenue: totalRevenue[0]?.total || 0,
        usersByRole: usersByRole.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
        claimsByStatus: claimsByStatus.reduce((acc, c) => ({ ...acc, [c._id]: c.count }), {}),
        monthlyRevenue,
        recentPayments
      });
    }

    if (role === 'agent') {
      const [totalClients, activeClientPolicies, totalLeads, convertedLeads, commission] = await Promise.all([
        UserPolicy.distinct('userId', { agentId: req.user._id }),
        UserPolicy.countDocuments({ agentId: req.user._id, status: 'active' }),
        Lead.countDocuments({ agentId: req.user._id }),
        Lead.countDocuments({ agentId: req.user._id, status: 'converted' }),
        UserPolicy.aggregate([
          { $match: { agentId: req.user._id, status: 'active' } },
          { $group: { _id: null, totalPremium: { $sum: '$premiumAmount' } } }
        ])
      ]);

      const leadsByStatus = await Lead.aggregate([
        { $match: { agentId: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const upcomingFollowUps = await Lead.find({
        agentId: req.user._id,
        followUpDate: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
      }).sort({ followUpDate: 1 }).limit(5);

      return res.json({
        totalClients: totalClients.length,
        activeClientPolicies,
        totalLeads,
        convertedLeads,
        conversionRate: totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : 0,
        estimatedCommission: (commission[0]?.totalPremium || 0) * 0.1, // 10% commission
        leadsByStatus: leadsByStatus.reduce((acc, l) => ({ ...acc, [l._id]: l.count }), {}),
        upcomingFollowUps
      });
    }

    // Customer
    const [activePolicies, totalPremiumDue, claims, premiumsDue] = await Promise.all([
      UserPolicy.find({ userId: req.user._id, status: 'active' }).populate('policyId'),
      UserPolicy.aggregate([
        { $match: { userId: req.user._id, status: 'active' } },
        { $group: { _id: null, total: { $sum: '$premiumAmount' } } }
      ]),
      Claim.find({ userId: req.user._id }).sort({ submittedAt: -1 }).limit(5).populate({
        path: 'userPolicyId', populate: { path: 'policyId', select: 'name category' }
      }),
      UserPolicy.find({
        userId: req.user._id,
        status: 'active',
        nextPremiumDate: { $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
      }).populate('policyId', 'name category')
    ]);

    res.json({
      activePoliciesCount: activePolicies.length,
      activePolicies,
      totalPremiumDue: totalPremiumDue[0]?.total || 0,
      recentClaims: claims,
      premiumsDue,
      totalCoverage: activePolicies.reduce((sum, p) => sum + (p.coverageAmount || 0), 0)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get revenue reports
// @route   GET /api/analytics/revenue
exports.getRevenueReport = async (req, res) => {
  try {
    const { period = '6months' } = req.query;
    let startDate = new Date();

    if (period === '1month') startDate.setMonth(startDate.getMonth() - 1);
    else if (period === '3months') startDate.setMonth(startDate.getMonth() - 3);
    else if (period === '6months') startDate.setMonth(startDate.getMonth() - 6);
    else startDate.setFullYear(startDate.getFullYear() - 1);

    const revenue = await Payment.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const byCategory = await Payment.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      { $lookup: { from: 'userpolicies', localField: 'userPolicyId', foreignField: '_id', as: 'userPolicy' } },
      { $unwind: { path: '$userPolicy', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'policies', localField: 'userPolicy.policyId', foreignField: '_id', as: 'policy' } },
      { $unwind: { path: '$policy', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$policy.category', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    res.json({ revenue, byCategory });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get agent performance
// @route   GET /api/analytics/agents
exports.getAgentPerformance = async (req, res) => {
  try {
    const agents = await User.find({ role: 'agent' }).select('name email avatar');

    const performance = await Promise.all(agents.map(async (agent) => {
      const [totalSales, totalLeads, convertedLeads] = await Promise.all([
        UserPolicy.countDocuments({ agentId: agent._id }),
        Lead.countDocuments({ agentId: agent._id }),
        Lead.countDocuments({ agentId: agent._id, status: 'converted' })
      ]);

      const revenue = await UserPolicy.aggregate([
        { $match: { agentId: agent._id } },
        { $group: { _id: null, total: { $sum: '$premiumAmount' } } }
      ]);

      return {
        agent: { _id: agent._id, name: agent.name, email: agent.email, avatar: agent.avatar },
        totalSales,
        totalLeads,
        convertedLeads,
        conversionRate: totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : 0,
        totalRevenue: revenue[0]?.total || 0,
        commission: (revenue[0]?.total || 0) * 0.1
      };
    }));

    res.json(performance.sort((a, b) => b.totalRevenue - a.totalRevenue));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get growth stats
// @route   GET /api/analytics/growth
exports.getGrowthStats = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [userGrowth, policyGrowth] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      UserPolicy.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({ userGrowth, policyGrowth });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (admin)
// @route   GET /api/analytics/users
exports.getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ users, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
