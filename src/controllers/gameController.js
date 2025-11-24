const GameHistory = require('../models/GameHistory');
const User = require('../models/User');
const ProvablyFair = require('../utils/provablyFair');

console.log('🔄 GAME CONTROLLER LOADED - FIXED VERSION - ' + new Date().toISOString());
// @desc    Create new game
// @route   POST /api/games/create
// @access  Private
const createGame = async (req, res) => {
    try {
        console.log('🎮 CREATE GAME - User:', req.user);
        
        const { betAmount, choice } = req.body;
        const userId = req.user.id;

        // Validation
        if (!betAmount || betAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid bet amount is required'
            });
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User authentication required'
            });
        }

        // Get user from database
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        console.log('💰 User balance check:', user.balance, 'vs bet:', betAmount);

        if (user.balance < betAmount) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance'
            });
        }

        // Generate provably fair result
        const serverSeed = ProvablyFair.generateServerSeed();
        const clientSeed = ProvablyFair.generateClientSeed();
        const result = ProvablyFair.calculateResult(serverSeed.seed, clientSeed, 0);

        console.log('🎲 Game result:', result.result);

        // Determine winner and payout
        const isWinner = choice === result.result;
        const pot = betAmount * 2;
        const fee = pot * 0.02;
        const payout = isWinner ? (pot - fee) : 0;

        // Create game record
        const game = await GameHistory.create({
            gameId: 'game_' + Date.now(),
            provablyFair: {
                serverSeed: serverSeed.seed,
                serverSeedHash: serverSeed.hash,
                clientSeed: clientSeed,
                nonce: 0,
                resultHash: result.hash
            },
            player1: {
                userId: userId,
                username: user.username,
                choice: choice || 'heads',
                betAmount: betAmount
            },
            player2: {
                username: 'Bot_Opponent',
                choice: result.result === 'heads' ? 'tails' : 'heads',
                betAmount: betAmount,
                isBot: true
            },
            coinResult: result.result,
            winner: isWinner ? 'player1' : 'player2',
            betAmount: betAmount,
            totalPot: pot,
            feeAmount: fee,
            payout: payout,
            isBotGame: true,
            status: 'completed'
        });

        console.log('💾 Game saved to database:', game.gameId);

        // Update user stats
        user.totalGames += 1;
        user.totalWagered += betAmount;
        
        if (isWinner) {
            user.gamesWon += 1;
            user.netProfit += (payout - betAmount);
            user.balance += payout; // Add winnings
        } else {
            user.netProfit -= betAmount;
            user.balance -= betAmount; // Deduct loss
        }
        
        await user.save();
        console.log('📊 User updated - New balance:', user.balance);

        res.status(201).json({
            success: true,
            message: 'Game created successfully',
            data: {
                gameId: game.gameId,
                betAmount: betAmount,
                yourChoice: choice,
                coinResult: result.result,
                isWinner: isWinner,
                payout: payout,
                newBalance: user.balance,
                provablyFair: {
                    serverSeedHash: serverSeed.hash,
                    clientSeed: clientSeed,
                    nonce: 0
                }
            }
        });

    } catch (error) {
        console.error('❌ Game creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating game',
            error: error.message
        });
    }
};

// @desc    Get game result
// @route   GET /api/games/:id/result
// @access  Public
const getGameResult = async (req, res) => {
    try {
        const gameId = req.params.id;
        
        const game = await GameHistory.findOne({ gameId });
        if (!game) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Game result retrieved',
            data: game
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error getting game result',
            error: error.message
        });
    }
};

module.exports = {
    createGame,
    getGameResult
};