const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function checkGameData() {
    try {
        console.log('🔍 CHECKING GAME DATA IN DATABASE\n');
        
        // Get recent games
        const response = await axios.get(`${API_BASE}/game-history/recent`);
        const games = response.data.data || [];
        
        console.log('📊 RECENT GAMES:');
        
        if (games.length === 0) {
            console.log('   No games found in database');
            return;
        }
        
        games.forEach((game, index) => {
            console.log(`\n🎯 Game ${index + 1}:`);
            console.log(`   ID: ${game.gameId}`);
            console.log(`   Players: ${game.player1?.username} vs ${game.player2?.username}`);
            console.log(`   Bet: $${game.betAmount}`);
            console.log(`   Result: ${game.coinResult}`);
            console.log(`   Winner: ${game.winner}`);
            console.log(`   Date: ${new Date(game.createdAt).toLocaleString()}`);
            
            // Verify provably fair data exists
            if (game.provablyFair) {
                console.log(`   🔐 Provably Fair: ✅ (Seeds stored)`);
                console.log(`      Server Seed Hash: ${game.provablyFair.serverSeedHash?.substring(0, 20)}...`);
                console.log(`      Client Seed: ${game.provablyFair.clientSeed?.substring(0, 20)}...`);
            }
        });
        
        console.log(`\n📈 Total games in database: ${games.length}`);
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

checkGameData();