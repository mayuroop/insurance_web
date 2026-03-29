const Policy = require('../models/Policy');

// @desc    Get all policies
// @route   GET /api/policies
exports.getPolicies = async (req, res) => {
  try {
    const { category, search, minPremium, maxPremium, sort, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };

    if (category && category !== 'All') query.category = category;
    if (search) query.$text = { $search: search };
    if (minPremium || maxPremium) {
      query['premium.baseAmount'] = {};
      if (minPremium) query['premium.baseAmount'].$gte = Number(minPremium);
      if (maxPremium) query['premium.baseAmount'].$lte = Number(maxPremium);
    }

    let sortOption = { popularity: -1 };
    if (sort === 'price_low') sortOption = { 'premium.baseAmount': 1 };
    if (sort === 'price_high') sortOption = { 'premium.baseAmount': -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'newest') sortOption = { createdAt: -1 };

    const total = await Policy.countDocuments(query);
    const policies = await Policy.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      policies,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single policy
// @route   GET /api/policies/:id
exports.getPolicy = async (req, res) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) return res.status(404).json({ message: 'Policy not found' });
    res.json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create policy (admin only)
// @route   POST /api/policies
exports.createPolicy = async (req, res) => {
  try {
    req.body.createdBy = req.user._id;
    const policy = await Policy.create(req.body);
    res.status(201).json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update policy (admin only)
// @route   PUT /api/policies/:id
exports.updatePolicy = async (req, res) => {
  try {
    const policy = await Policy.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!policy) return res.status(404).json({ message: 'Policy not found' });
    res.json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete policy (admin only)
// @route   DELETE /api/policies/:id
exports.deletePolicy = async (req, res) => {
  try {
    const policy = await Policy.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!policy) return res.status(404).json({ message: 'Policy not found' });
    res.json({ message: 'Policy deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Compare policies
// @route   POST /api/policies/compare
exports.comparePolicies = async (req, res) => {
  try {
    const { policyIds } = req.body;
    if (!policyIds || policyIds.length < 2) {
      return res.status(400).json({ message: 'Please provide at least 2 policy IDs to compare' });
    }
    const policies = await Policy.find({ _id: { $in: policyIds } });
    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Premium calculator
// @route   POST /api/policies/calculate-premium
exports.calculatePremium = async (req, res) => {
  try {
    const { policyId, age, income, coverageMultiplier = 1 } = req.body;
    const policy = await Policy.findById(policyId);
    if (!policy) return res.status(404).json({ message: 'Policy not found' });

    let premium = policy.premium.baseAmount;

    // Age factor
    if (age > 50) premium *= 1.5;
    else if (age > 40) premium *= 1.3;
    else if (age > 30) premium *= 1.1;

    // Income factor (lower income = slight discount)
    if (income < 300000) premium *= 0.9;
    else if (income > 1000000) premium *= 1.2;

    // Coverage multiplier
    premium *= coverageMultiplier;

    const result = {
      basePremium: policy.premium.baseAmount,
      calculatedPremium: Math.round(premium),
      frequency: policy.premium.frequency,
      coverage: policy.coverage * coverageMultiplier,
      factors: {
        ageFactor: age > 50 ? 1.5 : age > 40 ? 1.3 : age > 30 ? 1.1 : 1.0,
        incomeFactor: income < 300000 ? 0.9 : income > 1000000 ? 1.2 : 1.0,
        coverageMultiplier
      }
    };

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    AI Recommend policies
// @route   GET /api/policies/recommend
exports.recommendPolicies = async (req, res) => {
  try {
    const user = req.user;
    const age = user.dateOfBirth
      ? Math.floor((Date.now() - new Date(user.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
      : 30;

    const scores = {};
    const allPolicies = await Policy.find({ isActive: true });

    allPolicies.forEach(policy => {
      let score = 50; // base score

      // Age-based scoring
      if (age >= policy.minAge && age <= policy.maxAge) score += 20;
      if (age > 40 && policy.category === 'Health') score += 15;
      if (age > 50 && policy.category === 'Life') score += 15;
      if (age < 35 && policy.category === 'Travel') score += 10;

      // Income-based scoring
      if (user.income > 0) {
        const affordability = (policy.premium.baseAmount * 12) / user.income;
        if (affordability < 0.05) score += 20;
        else if (affordability < 0.1) score += 10;
        else if (affordability > 0.2) score -= 10;
      }

      // Risk profile scoring
      if (user.riskProfile === 'high') {
        if (policy.category === 'Health' || policy.category === 'Life') score += 15;
        if (policy.coverage > 500000) score += 10;
      }
      if (user.riskProfile === 'low' && policy.category === 'Property') score += 10;

      // Popularity boost
      score += Math.min(policy.popularity, 10);
      score += policy.rating * 2;

      scores[policy._id] = { policy, score, reasons: [] };

      // Generate reasons
      if (age > 40 && policy.category === 'Health') scores[policy._id].reasons.push('Recommended for your age group');
      if (user.riskProfile === 'high' && policy.coverage > 500000) scores[policy._id].reasons.push('High coverage for your risk profile');
      if (policy.rating >= 4.5) scores[policy._id].reasons.push('Highly rated by customers');
      if (scores[policy._id].reasons.length === 0) scores[policy._id].reasons.push('Popular choice');
    });

    const recommended = Object.values(scores)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => ({
        ...item.policy.toObject(),
        matchScore: Math.min(item.score, 100),
        reasons: item.reasons
      }));

    res.json(recommended);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
