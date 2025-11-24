const GameHistory = require('../models/GameHistory');
const User = require('../models/User');

// @desc    Get user's game history
// @route   GET /api/game-history/user/:userId
// @access  Public
const getUserGameHistory = async (req, res) => {
    try {
        const { userId } = req.params;
        const { limit = 20, page = 1 } = req.query;

        // Convert string userId to MongoDB ObjectId
        const mongoose = require('mongoose');
        let userObjectId;
        
        try {
            userObjectId = new mongoose.Types.ObjectId(userId);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID format'
            });
        }

        const games = await GameHistory.find({
            $or: [
                { 'player1.userId': userObjectId },
                { 'player2.userId': userObjectId }
            ]
        })
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('player1.userId', 'username privacyStatus anonymousName')
        .populate('player2.userId', 'username privacyStatus anonymousName');

        const total = await GameHistory.countDocuments({
            $or: [
                { 'player1.userId': userObjectId },
                { 'player2.userId': userObjectId }
            ]
        });

        // Format response to respect privacy
        const formattedGames = games.map(game => {
            const player1 = game.player1.userId;
            const player2 = game.player2.userId;

            // Handle player1 display name
            let player1DisplayName;
            if (player1) {
                player1DisplayName = player1.privacyStatus === 'anonymous' ? 
                    (player1.anonymousName || 'Anonymous') : 
                    player1.username;
            } else {
                player1DisplayName = game.player1.username || 'Unknown';
            }

            // Handle player2 display name
            let player2DisplayName;
            if (player2) {
                player2DisplayName = player2.privacyStatus === 'anonymous' ? 
                    (player2.anonymousName || 'Anonymous') : 
                    player2.username;
            } else if (game.player2.isBot) {
                player2DisplayName = game.player2.username || 'Bot';
            } else {
                player2DisplayName = game.player2.username || 'Unknown';
            }

            return {
                gameId: game.gameId,
                player1: {
                    displayName: player1DisplayName,
                    choice: game.player1.choice,
                    betAmount: game.player1.betAmount,
                    isBot: false
                },
                player2: {
                    displayName: player2DisplayName,
                    choice: game.player2.choice,
                    betAmount: game.player2.betAmount,
                    isBot: game.player2.isBot || false
                },
                coinResult: game.coinResult,
                winner: game.winner,
                totalPot: game.totalPot,
                feeAmount: game.feeAmount,
                payout: game.payout,
                createdAt: game.createdAt
            };
        });

        res.status(200).json({
            success: true,
            message: 'User game history retrieved successfully',
            data: {
                games: formattedGames,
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
            message: 'Error retrieving game history',
            error: error.message
        });
    }
};

// @desc    Get recent games
// @route   GET /api/game-history/recent
// @access  Public
const getRecentGames = async (req, res) => {
    try {
        const { limit = 10 } = req.query;

        const games = await GameHistory.find()
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .populate('player1.userId', 'username privacyStatus anonymousName')
            .populate('player2.userId', 'username privacyStatus anonymousName');

        // 🆕 SIMPLIFIED VERSION - Handle bot opponents safely
        const formattedGames = games.map(game => {
            // Simple display names without complex privacy checks
            const player1DisplayName = game.player1.userId?.username || game.player1.username || 'Player1';
            const player2DisplayName = game.player2.isBot ? 
                (game.player2.username || 'Bot') : 
                (game.player2.userId?.username || game.player2.username || 'Player2');

            return {
                gameId: game.gameId,
                player1: {
                    displayName: player1DisplayName,
                    choice: game.player1.choice,
                    betAmount: game.player1.betAmount,
                    isBot: false
                },
                player2: {
                    displayName: player2DisplayName,
                    choice: game.player2.choice,
                    betAmount: game.player2.betAmount,
                    isBot: game.player2.isBot || false
                },
                coinResult: game.coinResult,
                winner: game.winner,
                totalPot: game.totalPot,
                feeAmount: game.feeAmount,
                payout: game.payout,
                isBotGame: game.isBotGame || false,
                createdAt: game.createdAt
            };
        });

        res.status(200).json({
            success: true,
            message: 'Recent games retrieved successfully',
            data: {
                games: formattedGames
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving recent games',
            error: error.message
        });
    }
};

// @desc    Get game statistics
// @route   GET /api/game-history/stats
// @access  Public
const getGameStats = async (req, res) => {
    try {
        // Total games played
        const totalGames = await GameHistory.countDocuments();
        
        // Total volume traded
        const volumeResult = await GameHistory.aggregate([
            {
                $group: {
                    _id: null,
                    totalVolume: { $sum: '$totalPot' },
                    totalFees: { $sum: '$feeAmount' }
                }
            }
        ]);

        // Recent activity (last 24 hours)
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const dailyGames = await GameHistory.countDocuments({
            createdAt: { $gte: oneDayAgo }
        });

        const stats = {
            totalGames,
            totalVolume: volumeResult[0]?.totalVolume || 0,
            totalFees: volumeResult[0]?.totalFees || 0,
            dailyGames,
            averageBet: totalGames > 0 ? (volumeResult[0]?.totalVolume || 0) / totalGames / 2 : 0
        };

        res.status(200).json({
            success: true,
            message: 'Game statistics retrieved successfully',
            data: stats
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving game statistics',
            error: error.message
        });
    }
};

module.exports = {
    getUserGameHistory,
    getRecentGames,
    getGameStats
};