const mongoose = require('mongoose');

const gameHistorySchema = new mongoose.Schema({
    gameId: {
        type: String,
        required: true,
        unique: true
    },
    
    // 🆕 PROVABLY FAIR FIELDS
    provablyFair: {
        serverSeed: {
            type: String,
            required: true
        },
        serverSeedHash: {
            type: String,
            required: true
        },
        clientSeed: {
            type: String,
            required: true
        },
        nonce: {
            type: Number,
            default: 0
        },
        resultHash: {
            type: String,
            required: true
        }
    },
    
    player1: {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        username: String,
        choice: {
            type: String,
            enum: ['heads', 'tails'],
            required: true
        },
        betAmount: {
            type: Number,
            required: true
        }
    },
    player2: {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        username: String,
        choice: {
            type: String,
            enum: ['heads', 'tails'],
            required: true
        },
        betAmount: {
            type: Number,
            required: true
        },
        isBot: {
            type: Boolean,
            default: false
        }
    },
    coinResult: {
        type: String,
        enum: ['heads', 'tails'],
        required: true
    },
    winner: {
        type: String,
        enum: ['player1', 'player2', 'draw'],
        required: true
    },
    betAmount: {
        type: Number,
        required: true
    },
    totalPot: {
        type: Number,
        required: true
    },
    transactionFee: {
        type: Number,
        default: 0.02
    },
    feeAmount: {
        type: Number,
        required: true
    },
    payout: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['completed', 'cancelled', 'disputed'],
        default: 'completed'
    },
    isBotGame: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date,
        default: Date.now
    }
});

// Add index for faster queries
gameHistorySchema.index({ createdAt: -1 });
gameHistorySchema.index({ 'player1.userId': 1 });
gameHistorySchema.index({ 'player2.userId': 1 });

// Static method to get player game history
gameHistorySchema.statics.findByPlayerId = function(playerId) {
    return this.find({
        $or: [
            { 'player1.userId': playerId },
            { 'player2.userId': playerId }
        ]
    }).sort({ createdAt: -1 });
};

// Static method to get recent games
gameHistorySchema.statics.getRecentGames = function(limit = 50) {
    return this.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('player1.userId', 'username privacyStatus anonymousName')
        .populate('player2.userId', 'username privacyStatus anonymousName');
};

// Method to get verification data (for frontend)
gameHistorySchema.methods.getVerificationData = function() {
    return {
        gameId: this.gameId,
        serverSeed: this.provablyFair.serverSeed,
        serverSeedHash: this.provablyFair.serverSeedHash,
        clientSeed: this.provablyFair.clientSeed,
        nonce: this.provablyFair.nonce,
        resultHash: this.provablyFair.resultHash,
        actualResult: this.coinResult
    };
};

const GameHistory = mongoose.model('GameHistory', gameHistorySchema);

module.exports = GameHistory;