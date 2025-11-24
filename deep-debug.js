const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function deepDebug() {
    try {
        // Get a failing game
        const gamesRes = await axios.get(`${API_BASE}/game-history/recent`);
        const game = gamesRes.data.data.games[0];
        
        console.log('🎮 GAME DATA FROM DATABASE:');
        console.log('Game ID:', game.gameId);
        console.log('Actual Result:', game.coinResult);
        
        // Get the raw database record with provably fair data
        console.log('\n🔍 Getting verification data...');
        const verifyRes = await axios.get(`${API_BASE}/verify/game/${game.gameId}/data`);
        const verificationData = verifyRes.data.data;
        
        console.log('📊 STORED PROVABLY FAIR DATA:');
        console.log('Server Seed:', verificationData.serverSeed?.substring(0, 20) + '...');
        console.log('Server Seed Hash:', verificationData.serverSeedHash?.substring(0, 20) + '...');
        console.log('Client Seed:', verificationData.clientSeed?.substring(0, 20) + '...');
        console.log('Nonce:', verificationData.nonce);
        console.log('Result Hash:', verificationData.resultHash?.substring(0, 20) + '...');
        console.log('Actual Result:', verificationData.actualResult);
        
        // Now verify it
        console.log('\n🔐 VERIFICATION RESULT:');
        const verifyResult = await axios.get(`${API_BASE}/verify/game/${game.gameId}`);
        const verification = verifyResult.data.data.verification;
        
        console.log('Calculated Result:', verification.calculatedResult);
        console.log('Actual Result:', verification.actualResult);
        console.log('Is Verified:', verification.isVerified);
        
        if (!verification.isVerified) {
            console.log('\n🚨 PROBLEM IDENTIFIED:');
            console.log('The seeds stored in the database are different from what verification uses!');
        }
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

deepDebug();
