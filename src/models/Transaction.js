const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['deposit', 'withdrawal', 'game_win', 'game_loss', 'fee'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    balanceBefore: {
        type: Number,
        required: true
    },
    balanceAfter: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    gameId: {
        type: String
    },
    transactionId: {
        type: String,
        unique: true,
        default: function() {
            return 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        }
    },
    status: {
        type: String,
        enum: ['completed', 'pending', 'failed', 'cancelled'],
        default: 'completed'
    },
    metadata: {
        type: Object,
        default: {}
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Remove the duplicate index definition that caused the warning
transactionSchema.index({ userId: 1, createdAt: -1 });
// transactionSchema.index({ transactionId: 1 }); // Remove this line since it's already unique

// Static method to get user transaction history
transactionSchema.statics.findByUserId = function(userId, limit = 50, page = 1) {
    return this.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);
};

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;