// Load environment variables from .env file
require('dotenv').config();

// Import required libraries
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken'); // 🆕 ADDED FOR AUTHENTICATION

const connectDB = require('../config/database');

// Create Express application
const app = express();

// Create HTTP server (needed for Socket.io)
const server = http.createServer(app);

// Configure Socket.io for real-time communication
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:3000", // Your frontend will run here
        methods: ["GET", "POST"]
    }
});

// Connect to MongoDB database (temporarily commented out for testing)
connectDB();

// MIDDLEWARE SETUP

// Allow frontend to connect to backend
app.use(cors());

// Parse JSON data from requests
app.use(express.json());

// HEALTH CHECK ROUTE
app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        success: true,
        status: 'OK', 
        message: 'Rivar Backend is running',
        timestamp: new Date().toISOString()
    });
});

// DEMO ROUTE - Test user registration
app.post('/api/test', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Test route working!',
        data: req.body
    });
});

// ========================
// 🚀 MOUNT ALL API ROUTES
// ========================

// 1. User routes
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// 2. Game routes  
const gameRoutes = require('./routes/gameRoutes');
app.use('/api/games', gameRoutes);

// 3. Leaderboard routes
const leaderboardRoutes = require('./routes/leaderboardRoutes');
app.use('/api/leaderboard', leaderboardRoutes);

// 4. 🆕 Authentication routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 5. GameHistory routes
const gameHistoryRoutes = require('./routes/gameHistoryRoutes');
app.use('/api/game-history', gameHistoryRoutes);
//6. Verification route
const verificationRoutes = require('./routes/verificationRoutes');
app.use('/api/verify', verificationRoutes);

//7.ADD PAYMENT ROUTES
const paymentRoutes = require('./routes/paymentRoutes');
app.use('/api/payment', paymentRoutes);

// ========================
// SOCKET.IO REAL-TIME GAMES WITH AUTHENTICATION
// ========================

const waitingPlayers = [];

io.on('connection', (socket) => {
    console.log('🎮 User connected:', socket.id);

    // 🆕 Store authenticated user info
    let authenticatedUser = null;

    // ===== AUTHENTICATION HANDLER =====
    socket.on('authenticate', (data) => {
        try {
            const { token } = data;
            
            if (!token) {
                socket.emit('authentication-error', {
                    message: 'No token provided'
                });
                return;
            }

            // Verify JWT token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            authenticatedUser = {
                id: decoded.userId,
                username: 'user_' + decoded.userId
            };

            console.log(`🔐 User authenticated: ${authenticatedUser.id}`);
            
            socket.emit('authenticated', {
                message: 'Authentication successful',
                user: authenticatedUser
            });

        } catch (error) {
            console.log('❌ Authentication failed:', error.message);
            socket.emit('authentication-error', {
                message: 'Invalid token'
            });
        }
    });

    // ===== PLAYER LOOKING FOR A GAME (WITH AUTH CHECK) =====
    socket.on('find-game', (data) => {
        // 🆕 Check if user is authenticated
        if (!authenticatedUser) {
            socket.emit('authentication-required', {
                message: 'Please authenticate before searching for games'
            });
            return;
        }

        const { betAmount } = data;
        
        console.log(`🔍 Authenticated user ${authenticatedUser.id} looking for $${betAmount} game`);
        
        // Add player to waiting list
        const playerInfo = {
            socketId: socket.id,
            playerId: authenticatedUser.id,
            playerName: authenticatedUser.username,
            betAmount: betAmount || 10,
            authenticated: true
        };
        
        waitingPlayers.push(playerInfo);

        // Notify player they're in queue
        socket.emit('game-status', {
            status: 'searching',
            message: 'Looking for opponent...',
            playersInQueue: waitingPlayers.length,
            authenticated: true
        });

        console.log(`📊 Players in queue: ${waitingPlayers.length}`);

        // Try to match players
        if (waitingPlayers.length >= 2) {
            const player1 = waitingPlayers[0];
            const player2 = waitingPlayers[1];
            
            // Check if bet amounts are compatible (within 20%)
            const betDiff = Math.abs(player1.betAmount - player2.betAmount);
            const maxDiff = Math.max(player1.betAmount, player2.betAmount) * 0.2;
            
            if (betDiff <= maxDiff) {
                // Remove matched players from waiting list
                waitingPlayers.splice(0, 2);
                
                // Create game ID
                const gameId = 'game_' + Date.now();
                
                console.log(`🎯 Matched ${player1.playerName} with ${player2.playerName} for game ${gameId}`);

                // Notify Player 1
                io.to(player1.socketId).emit('game-matched', {
                    status: 'matched',
                    opponent: player2.playerName,
                    opponentId: player2.playerId,
                    betAmount: Math.min(player1.betAmount, player2.betAmount),
                    gameId: gameId,
                    message: `Matched with ${player2.playerName}! Place your bet.`
                });
                
                // Notify Player 2
                io.to(player2.socketId).emit('game-matched', {
                    status: 'matched',
                    opponent: player1.playerName,
                    opponentId: player1.playerId,
                    betAmount: Math.min(player1.betAmount, player2.betAmount),
                    gameId: gameId,
                    message: `Matched with ${player1.playerName}! Place your bet.`
                });
            }
        }
    });

    // ===== PLAYER PLACES BET (WITH AUTH CHECK) - PROVABLY FAIR VERSION =====
    socket.on('place-bet', (data) => {
        // 🆕 Check authentication
        if (!authenticatedUser) {
            socket.emit('authentication-required', {
                message: 'Please authenticate before placing bets'
            });
            return;
        }

        const { gameId, choice, betAmount } = data;
        
        console.log(`💰 Authenticated user ${authenticatedUser.id} placed bet: ${choice}`);
        
        socket.emit('bet-placed', {
            gameId,
            choice,
            status: 'waiting_for_opponent'
        });

        // 🆕 PROVABLY FAIR GAME PROCESSING
            // Create async function for game processing
    const processGameResult = async () => {
        try {
            // 🆕 PROVABLY FAIR: Generate seeds WITH DEBUG LOGGING
            const ProvablyFair = require('./utils/provablyFair');
            const GameHistory = require('./models/GameHistory');
       // 🆕 UPDATE USER STATISTICS WITH TRANSACTIONS (FIXED VERSION)
let User;
try {
    // Use mongoose to get the User model dynamically to avoid circular dependency
    const User = mongoose.model('User');
    user = await User.findById(authenticatedUser.id);
    
    if (user) {
        await user.updateGameStats(isWinner, actualBetAmount, payout, gameId);
        console.log(`📊 User stats & transactions updated: ${user.username}`);
        console.log(`💰 New balance: $${user.balance}`);
    }
} catch (error) {
    console.error('❌ Error updating user stats:', error);
    socket.emit('game-error', {
        message: 'Error processing game transaction'
    });
    return; // Important: stop execution if there's an error
}
            // Generate seeds
            const serverSeed = ProvablyFair.generateServerSeed();
            const clientSeed = ProvablyFair.generateClientSeed();

            // 🎯 ADD THESE CONSOLE LOGS:
            console.log('═══════════════════════════════════════');
            console.log('🔐 [DEBUG] GENERATING SEEDS FOR NEW GAME');
            console.log('═══════════════════════════════════════');
            console.log('📝 Server Seed:', serverSeed.seed.substring(0, 20) + '...');
            console.log('🔒 Server Seed Hash:', serverSeed.hash.substring(0, 20) + '...');
            console.log('👤 Client Seed:', clientSeed.substring(0, 20) + '...');

            // Calculate PROVABLY FAIR result
            const provablyFairResult = ProvablyFair.calculateResult(
                serverSeed.seed, 
                clientSeed,
                0 // nonce
            );

            console.log('🎲 Calculated Result:', provablyFairResult.result);
            console.log('📊 Result Hash:', provablyFairResult.hash.substring(0, 20) + '...');

            const coinResult = provablyFairResult.result;
            const isWinner = choice === coinResult;
            
            // Calculate payout (2% fee)
            const actualBetAmount = betAmount || 10;
            const pot = actualBetAmount * 2;
            const fee = pot * 0.02;
            const payout = pot - fee;

            console.log('💰 Bet Amount:', actualBetAmount);
            console.log('🏆 Winner:', isWinner ? 'PLAYER' : 'OPPONENT');

            // Create game history record
            const gameRecord = await GameHistory.create({
                gameId: gameId,
                provablyFair: {
                    serverSeed: serverSeed.seed,
                    serverSeedHash: serverSeed.hash,
                    clientSeed: clientSeed,
                    nonce: 0,
                    resultHash: provablyFairResult.hash
                },
                player1: {
                    userId: authenticatedUser.id,
                    username: authenticatedUser.username,
                    choice: choice,
                    betAmount: actualBetAmount
                },
                player2: {
                    username: 'Bot_Opponent',
                    choice: coinResult === 'heads' ? 'tails' : 'heads',
                    betAmount: actualBetAmount,
                    isBot: true
                },
                coinResult: coinResult,
                winner: isWinner ? 'player1' : 'player2',
                betAmount: actualBetAmount,
                totalPot: pot,
                feeAmount: fee,
                payout: payout,
                isBotGame: true
            });

            // 🎯 ADD THESE LOGS AFTER SAVING:
            console.log('💾 [DEBUG] SAVED TO DATABASE:');
            console.log('🆔 Game Record ID:', gameRecord._id);
            console.log('💿 Stored Server Seed:', gameRecord.provablyFair.serverSeed.substring(0, 20) + '...');
            console.log('📀 Stored Client Seed:', gameRecord.provablyFair.clientSeed.substring(0, 20) + '...');
            console.log('✅ Game saved successfully!');
            console.log('═══════════════════════════════════════\n');

            // UPDATE USER STATISTICS
            const user = await User.findById(authenticatedUser.id);
            if (user) {
                await user.updateGameStats(isWinner, actualBetAmount, payout);
                console.log(`📊 User stats updated: ${user.username}`);
            }

            // Send result to player
            socket.emit('game-result', {
                gameId,
                coinResult: coinResult,
                yourChoice: choice,
                isWinner: isWinner,
                betAmount: actualBetAmount,
                payout: isWinner ? payout : 0,
                fee: fee,
                authenticatedUser: authenticatedUser,
                gameRecordId: gameRecord._id,
                provablyFair: {
                    serverSeedHash: serverSeed.hash,
                    clientSeed: clientSeed,
                    nonce: 0,
                    resultHash: provablyFairResult.hash,
                    verificationMessage: 'Game result can be verified using the provided seeds'
                },
                message: isWinner ? 
                    `You won! Coin landed on ${coinResult}. You receive $${payout} (after 2% fee)` :
                    `You lost! Coin landed on ${coinResult}. Better luck next time!`
            });

        } catch (error) {
            console.error('❌ Error processing game:', error);
            socket.emit('game-error', {
                message: 'Error processing game result'
            });
        }
    };
        setTimeout(() => {
            processGameResult();
        }, 2000);
    });

    // ===== PLAYER CANCELS SEARCH =====
    socket.on('cancel-search', () => {
        const index = waitingPlayers.findIndex(player => player.socketId === socket.id);
        if (index !== -1) {
            waitingPlayers.splice(index, 1);
            console.log(`❌ Player ${socket.id} cancelled search`);
        }
        
        socket.emit('search-cancelled', {
            message: 'Game search cancelled'
        });
    });

    // ===== TEST SOCKET =====
    socket.on('test-message', (data) => {
        console.log('Test message received:', data);
        socket.emit('test-response', { 
            message: 'Hello from Rivar server!',
            timestamp: new Date().toISOString()
        });
    });

    // ===== DISCONNECTION HANDLING =====
    socket.on('disconnect', () => {
        console.log('📤 User disconnected:', socket.id);
        
        const index = waitingPlayers.findIndex(player => player.socketId === socket.id);
        if (index !== -1) {
            waitingPlayers.splice(index, 1);
            console.log(`🗑️ Removed disconnected player from queue`);
        }
    });
});

// 404 HANDLER - FIXED for Express 5
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found: ' + req.originalUrl
    });
});

// ERROR HANDLING MIDDLEWARE
app.use((err, req, res, next) => {
    console.error('Server error:', err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// START THE SERVER
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`🚀 Rivar Backend running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    console.log(`👤 User routes: http://localhost:${PORT}/api/users`);
    console.log(`🎮 Game routes: http://localhost:${PORT}/api/games`);
    console.log(`🏆 Leaderboard: http://localhost:${PORT}/api/leaderboard`);
    console.log(`🔐 Auth routes: http://localhost:${PORT}/api/auth`);
    console.log(`🎯 Ready for development!`);
});
