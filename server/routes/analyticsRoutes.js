const express = require('express');
const router = express.Router();
const { getDashboardStats, getRevenueReport, getAgentPerformance, getGrowthStats, getUsers } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/dashboard', protect, getDashboardStats);
router.get('/revenue', protect, authorize('admin'), getRevenueReport);
router.get('/agents', protect, authorize('admin'), getAgentPerformance);
router.get('/growth', protect, authorize('admin'), getGrowthStats);
router.get('/users', protect, authorize('admin'), getUsers);

module.exports = router;
