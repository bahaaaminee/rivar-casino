const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function debugGameError() {
    try {
        console.log('🔧 DEBUGGING GAME CREATION ERROR\n');
        
        // Create a test user
        const timestamp = Date.now().toString().slice(-6);
        const register = await axios.post(`${API_BASE}/auth/register`, {
            username: `debug${timestamp}`,
            email: `debug${timestamp}@test.com`,
            password: 'password123'
        });
        
        const authToken = register.data.data.token;
        console.log('✅ User created');

        // Try to create a game with detailed error logging
        console.log('\n🎮 Attempting to create game...');
        try {
            const game = await axios.post(`${API_BASE}/games/create`, {
                betAmount: 50,
                choice: 'heads'
            }, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            
            console.log('✅ SUCCESS! Game created:', game.data.data);
            
        } catch (gameError) {
            console.log('❌ GAME CREATION FAILED:');
            console.log('   Status:', gameError.response?.status);
            console.log('   Message:', gameError.response?.data?.message);
            console.log('   Error:', gameError.response?.data?.error);
            console.log('   Full response:', JSON.stringify(gameError.response?.data, null, 2));
        }

    } catch (error) {
        console.error('❌ Debug failed:', error.message);
    }
}

debugGameError();