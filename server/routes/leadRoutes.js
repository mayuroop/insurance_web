const express = require('express');
const router = express.Router();
const { getLeads, addLead, updateLead, deleteLead, getLead } = require('../controllers/leadController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('agent'));

router.get('/', getLeads);
router.post('/', addLead);
router.get('/:id', getLead);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);

module.exports = router;
