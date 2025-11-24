const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';
const USER_ID = '69231fe4316909f7e1b2fbcb';

async function findAndVerifyGames() {
    try {
        console.log('🔍 Finding your games...\n');
        
        // Get user's game history
        const gamesRes = await axios.get(`${API_BASE}/game-history/user/${USER_ID}`);
        const games = gamesRes.data.data.games;
        
        console.log(`📊 Found ${games.length} games:\n`);
        
        // Display all games and verify each one
        for (let i = 0; i < Math.min(games.length, 5); i++) {
            const game = games[i];
            console.log(`🎮 GAME ${i + 1}:`);
            console.log(`   Game ID: ${game.gameId}`);
            console.log(`   Result: ${game.coinResult}`);
            console.log(`   Winner: ${game.winner}`);
            console.log(`   Date: ${new Date(game.createdAt).toLocaleTimeString()}`);
            
            // Verify this game
            try {
                const verifyRes = await axios.get(`${API_BASE}/verify/game/${game.gameId}`);
                const verification = verifyRes.data.data.verification;
                
                console.log(`   🔐 Verification: ${verification.isVerified ? '✅ VERIFIED' : '❌ FAILED'}`);
                console.log(`   Calculated: ${verification.calculatedResult}, Actual: ${verification.actualResult}`);
                
                if (verification.isVerified) {
                    console.log(`   🎯 Seeds match! Game is provably fair.`);
                } else {
                    console.log(`   ⚠️  Verification failed! Something is wrong.`);
                }
            } catch (error) {
                console.log(`   ❌ Verification error: ${error.response?.data?.message || error.message}`);
            }
            console.log('---');
        }
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

findAndVerifyGames();
