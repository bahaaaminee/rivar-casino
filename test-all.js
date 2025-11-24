const axios = require('axios');
const API_BASE = 'http://localhost:5000/api';

async function testAll() {
    try {
        console.log('🚀 STARTING COMPREHENSIVE SYSTEM TEST\n');
        
        // 1. Authentication
        console.log('1. 🔐 Testing Authentication...');
        const loginRes = await axios.post(`${API_BASE}/auth/login`, {
            email: 'real@rivar.com',
            password: 'password123'
        });
        const token = loginRes.data.data.token;
        console.log('   ✅ Login successful');
        
        const headers = { Authorization: `Bearer ${token}` };

        // 2. Payment System
        console.log('\n2. 💰 Testing Payment System...');
        const balanceRes = await axios.get(`${API_BASE}/payment/balance`, { headers });
        console.log('   Initial balance:', balanceRes.data.data.balance);
        
        const depositRes = await axios.post(`${API_BASE}/payment/deposit`, {
            amount: 500,
            description: 'System test deposit'
        }, { headers });
        console.log('   ✅ Deposit successful. New balance:', depositRes.data.data.newBalance);

        // 3. Game History & Stats
        console.log('\n3. 📊 Testing Analytics...');
        const statsRes = await axios.get(`${API_BASE}/game-history/stats`);
        console.log('   Total games:', statsRes.data.data.totalGames);
        console.log('   Total volume:', statsRes.data.data.totalVolume);
        console.log('   Total fees:', statsRes.data.data.totalFees);

        // 4. Leaderboard
        console.log('\n4. 🏆 Testing Leaderboard...');
        const leaderboardRes = await axios.get(`${API_BASE}/leaderboard/weekly`);
        console.log('   Leaderboard entries:', leaderboardRes.data.data.leaderboard.length);

        console.log('\n🎉 ALL SYSTEM TESTS COMPLETED SUCCESSFULLY!');
        console.log('\n💡 Now test real-time gaming in browser console:');
        console.log('   - Go to http://localhost:5000/api/health');
        console.log('   - Use the browser console code to play games');
        console.log('   - Watch server logs for transaction updates');
        
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testAll();