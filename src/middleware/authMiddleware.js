const jwt = require('jsonwebtoken');
const User = require('../models/User');
console.log('🔄 AUTH MIDDLEWARE LOADED - FIXED VERSION - ' + new Date().toISOString());
// Protect routes - verify JWT token
const protect = async (req, res, next) => {
    try {
        let token;

        // Check for token in header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, no token provided'
            });
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // 🚨 FIX: Get real user from database
            const user = await User.findById(decoded.userId).select('-password');
            
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            // Set real user data
            req.user = {
                id: user._id.toString(),
                username: user.username,
                email: user.email
            };
            
            console.log('🔐 User authenticated:', req.user.id, req.user.username);
            next();
            
        } catch (error) {
            console.error('❌ Token verification failed:', error.message);
            return res.status(401).json({
                success: false,
                message: 'Not authorized, invalid token'
            });
        }

    } catch (error) {
        console.error('❌ Auth middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Authentication error',
            error: error.message
        });
    }
};

module.exports = { protect };