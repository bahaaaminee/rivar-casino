const express = require('express');
const { 
    deposit, 
    withdraw, 
    getTransactions, 
    getBalance 
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All payment routes are protected
router.post('/deposit', protect, deposit);
router.post('/withdraw', protect, withdraw);
router.get('/transactions', protect, getTransactions);
router.get('/balance', protect, getBalance);

module.exports = router;