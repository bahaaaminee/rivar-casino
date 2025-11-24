const GameHistory = require('../models/GameHistory');
const ProvablyFair = require('../utils/provablyFair');

// @desc    Verify game result
// @route   GET /api/verify/game/:gameId
// @access  Public
const verifyGame = async (req, res) => {
    try {
        const { gameId } = req.params;

        const game = await GameHistory.findOne({ gameId });
        
        if (!game) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        console.log('🔍 VERIFICATION - USING SEEDS FROM DB:');
        console.log('   Server Seed:', game.provablyFair.serverSeed.substring(0, 20) + '...');
        console.log('   Client Seed:', game.provablyFair.clientSeed.substring(0, 20) + '...');
        console.log('   Nonce:', game.provablyFair.nonce);

        // Verify the game result USING THE STORED SEEDS
        const verification = ProvablyFair.verifyGame(
            game.provablyFair.serverSeed,
            game.provablyFair.clientSeed,
            game.provablyFair.nonce
        );

        console.log('   Calculated Result:', verification.result);
        console.log('   Actual Result:', game.coinResult);

        const isVerified = verification.result === game.coinResult;

        res.status(200).json({
            success: true,
            message: isVerified ? 'Game verified successfully' : 'Game verification failed',
            data: {
                gameId: game.gameId,
                verification: {
                    serverSeed: game.provablyFair.serverSeed,
                    serverSeedHash: game.provablyFair.serverSeedHash,
                    clientSeed: game.provablyFair.clientSeed,
                    nonce: game.provablyFair.nonce,
                    calculatedResult: verification.result,
                    actualResult: game.coinResult,
                    resultHash: verification.hash,
                    isVerified: isVerified
                }
            }
        });

    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Error verifying game',
            error: error.message
        });
    }
};

// @desc    Get verification data for a game
// @route   GET /api/verify/game/:gameId/data
// @access  Public
const getVerificationData = async (req, res) => {
    try {
        const { gameId } = req.params;

        const game = await GameHistory.findOne({ gameId });
        
        if (!game) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Verification data retrieved',
            data: game.getVerificationData()
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving verification data',
            error: error.message
        });
    }
};

module.exports = {
    verifyGame,
    getVerificationData
};