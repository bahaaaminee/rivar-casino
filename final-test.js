const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function finalTest() {
    console.log('🎯 FINAL PROVABLY FAIR TEST\n');
    
    // Get the most recent game (should be after our fixes)
    const gamesRes = await axios.get(`${API_BASE}/game-history/recent`);
    const games = gamesRes.data.data.games;
    
    if (games.length === 0) {
        console.log('❌ No games found. Play a game first.');
        return;
    }
    
    const recentGame = games[0];
    console.log('Testing game:', recentGame.gameId);
    console.log('Created:', new Date(recentGame.createdAt).toLocaleTimeString());
    
    try {
        const verifyRes = await axios.get(`${API_BASE}/verify/game/${recentGame.gameId}`);
        const verification = verifyRes.data.data.verification;
        
        console.log('\n🔐 VERIFICATION RESULT:');
        console.log('Calculated:', verification.calculatedResult);
        console.log('Actual:', verification.actualResult);
        console.log('Verified:', verification.isVerified ? '✅ SUCCESS' : '❌ FAILED');
        
        if (verification.isVerified) {
            console.log('\n🎉 PROVABLY FAIR IS WORKING CORRECTLY!');
        } else {
            console.log('\n💀 CRITICAL BUG: Seeds are still not matching!');
            console.log('This means the issue is in the database saving or retrieval.');
        }
        
    } catch (error) {
        console.log('❌ Verification error:', error.response?.data?.message);
    }
}

finalTest();
