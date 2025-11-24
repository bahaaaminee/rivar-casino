const express = require('express');
const router = express.Router();
const { createGame, getGameResult } = require('../controllers/gameController');
const { protect } = require('../middleware/authMiddleware'); // 🆕 ADD THIS LINE

console.log('🔄 GAME ROUTES LOADED');

// 🆕 ADD protect middleware to game creation route
router.post('/create', protect, createGame); // 🆕 ADD protect HERE
router.get('/:id/result', getGameResult);

module.exports = router;