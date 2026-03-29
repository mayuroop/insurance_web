const express = require('express');
const router = express.Router();
const { fileClaim, getClaims, updateClaimStatus, getClaim } = require('../controllers/claimController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, fileClaim);
router.get('/', protect, getClaims);
router.get('/:id', protect, getClaim);
router.put('/:id/status', protect, authorize('admin'), updateClaimStatus);

module.exports = router;
