const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function debugVerification() {
    try {
        // Test a specific failing game
        const gameId = 'game_1763912632532'; // One that failed
        
        console.log('🔍 Debugging game:', gameId);
        
        // Get the verification data
        const verifyRes = await axios.get(`${API_BASE}/verify/game/${gameId}`);
        const verification = verifyRes.data.data.verification;
        
        console.log('\n📊 VERIFICATION DATA:');
        console.log('Server Seed:', verification.serverSeed);
        console.log('Client Seed:', verification.clientSeed);
        console.log('Nonce:', verification.nonce);
        console.log('Calculated Result:', verification.calculatedResult);
        console.log('Actual Result:', verification.actualResult);
        console.log('Result Hash:', verification.resultHash);
        console.log('Is Verified:', verification.isVerified);
        
        // Let's manually verify the hash calculation
        console.log('\n🔧 MANUAL VERIFICATION:');
        const combined = verification.serverSeed + verification.clientSeed + verification.nonce.toString();
        console.log('Combined string:', combined.substring(0, 50) + '...');
        
        const crypto = require('crypto');
        const hash = crypto.createHash('sha256').update(combined).digest('hex');
        console.log('Calculated hash:', hash.substring(0, 16) + '...');
        console.log('Stored hash:', verification.resultHash.substring(0, 16) + '...');
        console.log('Hashes match:', hash === verification.resultHash);
        
        const value = parseInt(hash.substring(0, 8), 16);
        const result = value % 2 === 0 ? 'heads' : 'tails';
        console.log('Hash value:', value);
        console.log('Manual result:', result);
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

debugVerification();
