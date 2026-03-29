const express = require('express');
const router = express.Router();
const {
  getPolicies, getPolicy, createPolicy, updatePolicy, deletePolicy,
  comparePolicies, calculatePremium, recommendPolicies
} = require('../controllers/policyController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getPolicies);
router.get('/recommend', protect, recommendPolicies);
router.post('/compare', comparePolicies);
router.post('/calculate-premium', calculatePremium);
router.get('/:id', getPolicy);
router.post('/', protect, authorize('admin'), createPolicy);
router.put('/:id', protect, authorize('admin'), updatePolicy);
router.delete('/:id', protect, authorize('admin'), deletePolicy);

module.exports = router;
