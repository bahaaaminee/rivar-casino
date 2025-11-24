const express = require('express');
const { 
    testUsers, 
    createTestUser, 
    updatePrivacySettings,
    getUserProfile 
} = require('../controllers/userController');

const router = express.Router();

// Public routes
router.get('/test', testUsers);
router.post('/test-create', createTestUser);
router.put('/:id/privacy', updatePrivacySettings);
router.get('/:id/profile', getUserProfile);

module.exports = router;