const express = require('express');
const router = express.Router();
const { getUserPolicies, getUserPolicy, purchasePolicy, getAllUserPolicies } = require('../controllers/userPolicyController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getUserPolicies);
router.get('/all', protect, authorize('admin'), getAllUserPolicies);
router.get('/:id', protect, getUserPolicy);
router.post('/purchase', protect, purchasePolicy);

module.exports = router;
