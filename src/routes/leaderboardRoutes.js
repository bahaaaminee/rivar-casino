const express = require('express');
const { 
    getWeeklyLeaderboard, 
    getAllTimeLeaderboard, 
    getPlayerStats 
} = require('../controllers/leaderboardController');

const router = express.Router();

// Public leaderboard routes
router.get('/weekly', getWeeklyLeaderboard);
router.get('/all-time', getAllTimeLeaderboard);
router.get('/player/:playerId', getPlayerStats);

module.exports = router;