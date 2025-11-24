const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    // ... your existing schema fields remain the same ...
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [20, 'Username cannot exceed 20 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    balance: {
        type: Number,
        default: 1000.00,
        min: [0, 'Balance cannot be negative']
    },
    privacyStatus: {
        type: String,
        enum: ['public', 'anonymous'],
        default: 'public'
    },
    anonymousName: {
        type: String,
        default: function() {
            return 'Player_' + Math.floor(100 + Math.random() * 900);
        }
    },
    hideFromLeaderboards: {
        type: Boolean,
        default: false
    },
    totalGames: {
        type: Number,
        default: 0
    },
    gamesWon: {
        type: Number,
        default: 0
    },
    totalWagered: {
        type: Number,
        default: 0
    },
    netProfit: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    lastLogin: {
        type: Date,
        default: Date.now
    }
});

// Add methods to the schema
userSchema.methods.getDisplayName = function() {
    if (this.privacyStatus === 'anonymous') {
        return this.anonymousName;
    }
    return this.username;
};

userSchema.methods.isAnonymous = function() {
    return this.privacyStatus === 'anonymous';
};

// 🆕 PAYMENT SYSTEM METHODS - FIXED VERSION

// Method to update user balance with transaction record
userSchema.methods.updateBalance = async function(amount, type, description, gameId = null) {
    // Dynamic import to avoid circular dependency
    const Transaction = mongoose.model('Transaction');
    
    const balanceBefore = this.balance;
    this.balance += amount;
    
    // Ensure balance doesn't go negative
    if (this.balance < 0) {
        throw new Error('Insufficient funds');
    }
    
    // Create transaction record
    await Transaction.create({
        userId: this._id,
        type: type,
        amount: amount,
        balanceBefore: balanceBefore,
        balanceAfter: this.balance,
        description: description,
        gameId: gameId
    });
    
    // Save user with updated balance
    await this.save();
    
    return {
        newBalance: this.balance,
        transaction: {
            amount: amount,
            type: type,
            description: description
        }
    };
};

// Method to get transaction history
userSchema.methods.getTransactionHistory = async function(limit = 50, page = 1) {
    const Transaction = mongoose.model('Transaction');
    return await Transaction.findByUserId(this._id, limit, page);
};

// Method to deposit funds
userSchema.methods.deposit = async function(amount, description = 'Deposit') {
    if (amount <= 0) {
        throw new Error('Deposit amount must be positive');
    }
    return await this.updateBalance(amount, 'deposit', description);
};

// Method to withdraw funds
userSchema.methods.withdraw = async function(amount, description = 'Withdrawal') {
    if (amount <= 0) {
        throw new Error('Withdrawal amount must be positive');
    }
    if (this.balance < amount) {
        throw new Error('Insufficient funds for withdrawal');
    }
    return await this.updateBalance(-amount, 'withdrawal', description);
};

// Update the existing game stats method to use transactions
userSchema.methods.updateGameStats = async function(isWinner, betAmount, payout, gameId) {
    const Transaction = mongoose.model('Transaction');
    
    this.totalGames += 1;
    this.totalWagered += betAmount;
    
    if (isWinner) {
        this.gamesWon += 1;
        this.netProfit += (payout - betAmount);
        
        // Record win transaction
        await this.updateBalance(payout, 'game_win', `Game win - ${gameId}`, gameId);
    } else {
        this.netProfit -= betAmount;
        
        // Record loss transaction (already deducted via bet)
        await Transaction.create({
            userId: this._id,
            type: 'game_loss',
            amount: -betAmount,
            balanceBefore: this.balance + betAmount, // Balance before loss
            balanceAfter: this.balance,
            description: `Game loss - ${gameId}`,
            gameId: gameId
        });
    }
    
    // Record fee transaction
    const fee = betAmount * 0.02; // 2% fee
    await Transaction.create({
        userId: this._id,
        type: 'fee',
        amount: -fee,
        balanceBefore: this.balance + fee,
        balanceAfter: this.balance,
        description: `Game fee - ${gameId}`,
        gameId: gameId
    });
    
    await this.save();
};

// Create the User model from the schema
const User = mongoose.model('User', userSchema);

module.exports = User;