const express = require('express');
const { 
    getUserGameHistory, 
    getRecentGames, 
    getGameStats 
} = require('../controllers/gameHistoryController');

const router = express.Router();

// Public routes
router.get('/user/:userId', getUserGameHistory);
router.get('/recent', getRecentGames);
router.get('/stats', getGameStats);

module.exports = router;