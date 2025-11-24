const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';
let authToken = '';
let userId = '';

console.log('🎮 TESTING GAME SYSTEM & DATABASE\n');

async function testGameSystem() {
    try {
        // Step 1: Register and login
        console.log('1. 🔐 Setting up test user...');
        const timestamp = Date.now().toString().slice(-6);
        const register = await axios.post(`${API_BASE}/auth/register`, {
            username: `gamer${timestamp}`,
            email: `gamer${timestamp}@test.com`,
            password: 'password123'
        });
        
        authToken = register.data.data.token;
        userId = register.data.data.user.id;
        console.log('✅ User created:', register.data.data.user.username);

        // Step 2: Deposit funds for gaming
        console.log('\n2. 💰 Adding gaming funds...');
        await axios.post(`${API_BASE}/payment/deposit`, {
            amount: 1000,
            description: 'Gaming funds'
        }, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        console.log('✅ Funds deposited');

        // Step 3: Create multiple test games
        console.log('\n3. 🎮 Creating test games...');
        
        const games = [];
        const choices = ['heads', 'tails'];
        
        for (let i = 1; i <= 5; i++) {
            try {
                const game = await axios.post(`${API_BASE}/games/create`, {
                    betAmount: 50 + (i * 10), // Different bet amounts
                    choice: choices[Math.floor(Math.random() * choices.length)]
                }, {
                    headers: { Authorization: `Bearer ${authToken}` }
                });
                
                games.push(game.data.data);
                console.log(`   Game ${i}: ${game.data.data.gameId} - Bet: $${game.data.data.betAmount}`);
                
                // Small delay between games
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (error) {
                console.log(`   ❌ Game ${i} failed:`, error.response?.data?.message);
            }
        }

        // Step 4: Check game history
        console.log('\n4. 📚 Checking game history...');
        const history = await axios.get(`${API_BASE}/game-history/user/${userId}`);
        console.log('✅ Games in history:', history.data.data?.length || 0);
        
        if (history.data.data && history.data.data.length > 0) {
            history.data.data.forEach((game, index) => {
                console.log(`   ${index + 1}. ${game.gameId} - ${game.coinResult} - Winner: ${game.winner}`);
            });
        }

        // Step 5: Check database directly via API
        console.log('\n5. 🗄️ Checking database via API...');
        
        // Check user stats
        const profile = await axios.get(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        console.log('📊 User Stats:');
        console.log('   Total Games:', profile.data.data.user.totalGames);
        console.log('   Games Won:', profile.data.data.user.gamesWon);
        console.log('   Total Wagered:', profile.data.data.user.totalWagered);
        console.log('   Net Profit:', profile.data.data.user.netProfit);
        console.log('   Balance:', profile.data.data.user.balance);

        // Check transactions
        const transactions = await axios.get(`${API_BASE}/payment/transactions`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        console.log('💰 Transactions:', transactions.data.data.transactions.length);

        console.log('\n🎉 GAME SYSTEM TEST COMPLETED!');
        console.log('\n📋 Next: Check MongoDB Atlas to see the actual data');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testGameSystem();