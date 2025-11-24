const User = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc    Deposit funds
// @route   POST /api/payment/deposit
// @access  Private
const deposit = async (req, res) => {
    try {
        const { amount, description } = req.body;
        const userId = req.user.id;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid deposit amount is required'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const result = await user.deposit(amount, description || 'Account deposit');

        res.status(200).json({
            success: true,
            message: 'Deposit successful',
            data: {
                newBalance: result.newBalance,
                transaction: result.transaction
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error processing deposit',
            error: error.message
        });
    }
};

// @desc    Withdraw funds
// @route   POST /api/payment/withdraw
// @access  Private
const withdraw = async (req, res) => {
    try {
        const { amount, description } = req.body;
        const userId = req.user.id;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid withdrawal amount is required'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const result = await user.withdraw(amount, description || 'Account withdrawal');

        res.status(200).json({
            success: true,
            message: 'Withdrawal successful',
            data: {
                newBalance: result.newBalance,
                transaction: result.transaction
            }
        });

    } catch (error) {
        const statusCode = error.message.includes('Insufficient funds') ? 400 : 500;
        res.status(statusCode).json({
            success: false,
            message: 'Error processing withdrawal',
            error: error.message
        });
    }
};

// @desc    Get transaction history
// @route   GET /api/payment/transactions
// @access  Private
const getTransactions = async (req, res) => {
    try {
        const userId = req.user.id;
        const { limit = 20, page = 1 } = req.query;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const transactions = await user.getTransactionHistory(limit, page);
        const total = await Transaction.countDocuments({ userId });

        res.status(200).json({
            success: true,
            message: 'Transaction history retrieved',
            data: {
                transactions,
                currentBalance: user.balance,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving transactions',
            error: error.message
        });
    }
};

// @desc    Get user balance
// @route   GET /api/payment/balance
// @access  Private
const getBalance = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Balance retrieved',
            data: {
                balance: user.balance,
                currency: 'USD' // For fake money system
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving balance',
            error: error.message
        });
    }
};

module.exports = {
    deposit,
    withdraw,
    getTransactions,
    getBalance
};