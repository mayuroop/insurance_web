const express = require('express');
const router = express.Router();
const { processPayment, getPaymentHistory, getInvoice } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/process', protect, processPayment);
router.get('/history', protect, getPaymentHistory);
router.get('/invoice/:id', protect, getInvoice);

module.exports = router;
