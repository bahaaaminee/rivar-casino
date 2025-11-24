const express = require('express');
const { 
    verifyGame, 
    getVerificationData 
} = require('../controllers/verificationController');

const router = express.Router();

// Public verification routes
router.get('/game/:gameId', verifyGame);
router.get('/game/:gameId/data', getVerificationData);

module.exports = router;

