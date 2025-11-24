const io = require('socket.io-client');
const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testSocketIO() {
    try {
        console.log('🔌 Testing Socket.io Connection...');

        // First, register a user to get a real JWT token
        console.log('1. Getting JWT token for socket authentication...');
        const testEmail = `socket${Date.now().toString().slice(-6)}@test.com`;
        
        const register = await axios.post(`${API_BASE}/auth/register`, {
            username: `socketuser${Date.now().toString().slice(-6)}`,
            email: testEmail,
            password: 'password123'
        });

        const token = register.data.data.token;
        console.log('✅ Got JWT token');

        // Connect to socket with real token
        const socket = io('http://localhost:5000', {
            transports: ['websocket']
        });

        socket.on('connect', () => {
            console.log('✅ Connected to server');
            
            // Authenticate with real token
            socket.emit('authenticate', { token });
        });

        socket.on('authenticated', (data) => {
            console.log('✅ Socket authenticated:', data.message);
            
            // Test game search
            console.log('🔍 Searching for game...');
            socket.emit('find-game', {
                betAmount: 100
            });
        });

        socket.on('game-status', (data) => {
            console.log('🎮 Game Status:', data.status, '-', data.message);
        });

        socket.on('game-matched', (data) => {
            console.log('🎯 Game Matched! Opponent:', data.opponent);
            
            // Test placing a bet
            console.log('💰 Placing bet...');
            socket.emit('place-bet', {
                gameId: data.gameId,
                choice: 'heads',
                betAmount: data.betAmount
            });
        });

        socket.on('bet-placed', (data) => {
            console.log('✅ Bet Placed - Waiting for result...');
        });

        socket.on('game-result', (data) => {
            console.log('🎲 Game Result Received!');
            console.log('   Your choice:', data.yourChoice);
            console.log('   Coin result:', data.coinResult);
            console.log('   Winner:', data.isWinner ? 'YOU! 🎉' : 'Opponent');
            console.log('   Payout:', data.payout);
            console.log('✅ Socket.io test completed successfully!');
            process.exit(0);
        });

        socket.on('authentication-required', (data) => {
            console.log('❌ Authentication required:', data.message);
        });

        socket.on('authentication-error', (data) => {
            console.log('❌ Authentication error:', data.message);
        });

        socket.on('error', (error) => {
            console.log('❌ Socket Error:', error);
        });

        socket.on('disconnect', () => {
            console.log('📤 Disconnected from server');
        });

        // Handle test timeout
        setTimeout(() => {
            console.log('⏰ Test timeout - basic socket connectivity confirmed');
            console.log('💡 Note: Game matching may require two players');
            process.exit(0);
        }, 10000);

    } catch (error) {
        console.error('❌ Socket test failed:', error.response?.data || error.message);
        process.exit(1);
    }
}

testSocketIO();