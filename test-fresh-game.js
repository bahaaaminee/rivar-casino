const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testFreshGame() {
    try {
        console.log('🎯 Testing fresh game with fixed provably fair...\n');
        
        // We'll just check the most recent game
        const gamesRes = await axios.get(`${API_BASE}/game-history/recent`);
        const latestGame = gamesRes.data.data.games[0];
        
        if (latestGame) {
            console.log('Latest game:', latestGame.gameId);
            console.log('Created:', new Date(latestGame.createdAt).toLocaleTimeString());
            
            const verifyRes = await axios.get(`${API_BASE}/verify/game/${latestGame.gameId}`);
            const verification = verifyRes.data.data.verification;
            
            console.log('Result:', verification.actualResult);
            console.log('Calculated:', verification.calculatedResult);
            console.log('Verified:', verification.isVerified ? '✅ YES' : '❌ NO');
            
            if (verification.isVerified) {
                console.log('\n🎉 PROVABLY FAIR IS WORKING!');
            } else {
                console.log('\n🔧 Still issues. Need to debug further.');
            }
        } else {
            console.log('No games found. Play a game first.');
        }
        
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
}

testFreshGame();
