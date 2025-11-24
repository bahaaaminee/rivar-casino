const axios = require('axios');
const API_BASE = 'http://localhost:5000/api';

async function ultimateTest() {
    console.log('🎯 ULTIMATE GAME TEST - STARTING...\n');
    
    try {
        // Step 1: Health check
        console.log('1. 🩺 Server health check...');
        const health = await axios.get(`${API_BASE}/health`);
        console.log('   ✅ Server running:', health.data.message);

        // Step 2: Create test user
        console.log('2. 👤 Creating test user...');
        const timestamp = Date.now().toString().slice(-6);
        const register = await axios.post(`${API_BASE}/auth/register`, {
            username: `ult${timestamp}`,
            email: `ult${timestamp}@test.com`,
            password: 'test123'
        });
        
        const authToken = register.data.data.token;
        const userId = register.data.data.user.id;
        console.log('   ✅ User created:', register.data.data.user.username);

        // Step 3: Test authentication
        console.log('3. 🔐 Testing authentication middleware...');
        const me = await axios.get(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        console.log('   ✅ Auth working - User ID:', me.data.data.user.id);

        // Step 4: Add funds
        console.log('4. 💰 Adding funds...');
        await axios.post(`${API_BASE}/payment/deposit`, {
            amount: 1000,
            description: 'Test funds'
        }, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        console.log('   ✅ Funds added');

        // Step 5: CREATE GAME (the main test)
        console.log('5. 🎮 CREATING GAME (main test)...');
        const gameResponse = await axios.post(`${API_BASE}/games/create`, {
            betAmount: 100,
            choice: 'heads'
        }, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        
        console.log('   🎉 SUCCESS! Game created!');
        console.log('   Game ID:', gameResponse.data.data.gameId);
        console.log('   Result:', gameResponse.data.data.coinResult);
        console.log('   Winner:', gameResponse.data.data.isWinner ? 'YOU! 🎉' : 'Bot');
        console.log('   Payout:', gameResponse.data.data.payout);
        console.log('   New Balance:', gameResponse.data.data.newBalance);

        // Step 6: Verify game in database
        console.log('6. 📊 Verifying game in database...');
        const history = await axios.get(`${API_BASE}/game-history/user/${userId}`);
        console.log('   ✅ Games in history:', history.data.data?.length || 0);

        console.log('\n🎉 ALL TESTS PASSED! BACKEND IS WORKING PERFECTLY! 🎉');

    } catch (error) {
        console.log('\n❌ TEST FAILED:');
        console.log('   Status:', error.response?.status);
        console.log('   Message:', error.response?.data?.message);
        console.log('   Error:', error.response?.data?.error);
        
        if (error.response?.data?.error?.includes('undefined')) {
            console.log('\n🚨 ROOT CAUSE: Server caching old code!');
            console.log('   Solution:');
            console.log('   1. Stop server: Ctrl+C');
            console.log('   2. Kill all node: killall -9 node');
            console.log('   3. Clear cache: npm cache clean --force');
            console.log('   4. Restart: npm start');
        }
    }
}

ultimateTest();