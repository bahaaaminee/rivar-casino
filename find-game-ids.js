const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';
const USER_ID = '69231fe4316909f7e1b2fbcb';

async function findGameIds() {
    try {
        const gamesRes = await axios.get(`${API_BASE}/game-history/user/${USER_ID}`);
        const games = gamesRes.data.data.games;
        
        console.log('🎮 YOUR RECENT GAMES:');
        games.slice(0, 3).forEach((game, i) => {
            console.log(`${i + 1}. Game ID: ${game.gameId}`);
            console.log(`   Result: ${game.coinResult}, Winner: ${game.winner}`);
            console.log(`   Date: ${new Date(game.createdAt).toLocaleTimeString()}`);
            console.log('   ---');
        });
        
        if (games.length > 0) {
            console.log('💡 Use this Game ID for verification:');
            console.log(`curl http://localhost:5000/api/verify/game/${games[0].gameId}`);
        }
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}

findGameIds();
