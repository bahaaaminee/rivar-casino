const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema({
    player1: {
        type: String, // For mock data, use user IDs later
        required: true
    },
    player2: {
        type: String,
        required: true
    },
    betAmount: {
        type: Number,
        required: true,
        min: [1, 'Bet amount must be at least 1'],
        max: [10000, 'Bet amount cannot exceed 10000']
    },
    player1Choice: {
        type: String,
        enum: ['heads', 'tails'],
        required: true
    },
    player2Choice: {
        type: String,
        enum: ['heads', 'tails'],
        required: true
    },
    result: {
        type: String,
        enum: ['heads', 'tails', 'pending'],
        default: 'pending'
    },
    status: {
        type: String,
        enum: ['waiting', 'active', 'completed', 'cancelled'],
        default: 'waiting'
    },
    winner: {
        type: String, // player1 or player2
        default: null
    },
    transactionFee: {
        type: Number,
        default: 0.02 // 2% fee
    },
    totalPot: Number,
    feeAmount: Number,
    payout: Number,
    createdAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date
    }
});

// Calculate derived fields before saving
gameSessionSchema.pre('save', function(next) {
    if (this.isModified('betAmount')) {
        this.totalPot = this.betAmount * 2;
        this.feeAmount = this.totalPot * this.transactionFee;
        this.payout = this.totalPot - this.feeAmount;
    }
    next();
});

module.exports = mongoose.model('GameSession', gameSessionSchema);