const User = require('../models/User');

// @desc    Test user controller
// @route   GET /api/users/test
// @access  Public
const testUsers = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: 'User controller is working!',
            data: {
                feature: 'User registration with privacy settings',
                privacy_options: ['public', 'anonymous'],
                status: 'Ready for development'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error in user controller',
            error: error.message
        });
    }
};

// @desc    Create a test user with privacy options
// @route   POST /api/users/test-create
// @access  Public
const createTestUser = async (req, res) => {
    try {
        const { username, email, privacyStatus } = req.body;
        
        // Create a test user with privacy options
        const testUser = new User({
            username: username || 'testplayer',
            email: email || 'test@rivar.com',
            password: 'test123',
            balance: 1000.00,
            privacyStatus: privacyStatus || 'public' // Default to public
        });

        // Save to database
        await testUser.save();

        res.status(201).json({
            success: true,
            message: 'Test user created successfully',
            data: {
                id: testUser._id,
                username: testUser.username,
                displayName: testUser.getDisplayName(), // Use the new method
                email: testUser.email,
                balance: testUser.balance,
                privacyStatus: testUser.privacyStatus,
                isAnonymous: testUser.isAnonymous(),
                anonymousName: testUser.anonymousName
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating test user',
            error: error.message
        });
    }
};

// @desc    Update user privacy settings
// @route   PUT /api/users/:id/privacy
// @access  Public (for now - will be private later)
const updatePrivacySettings = async (req, res) => {
    try {
        const { privacyStatus, hideFromLeaderboards } = req.body;
        const userId = req.params.id;

        // Find user and update privacy settings
        const user = await User.findByIdAndUpdate(
            userId,
            {
                privacyStatus,
                hideFromLeaderboards
            },
            { new: true } // Return updated user
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Privacy settings updated successfully',
            data: {
                id: user._id,
                username: user.username,
                displayName: user.getDisplayName(),
                privacyStatus: user.privacyStatus,
                isAnonymous: user.isAnonymous(),
                anonymousName: user.anonymousName,
                hideFromLeaderboards: user.hideFromLeaderboards
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating privacy settings',
            error: error.message
        });
    }
};

// @desc    Get user public profile (respects privacy)
// @route   GET /api/users/:id/profile
// @access  Public
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Return different data based on privacy status
        let profileData;
        if (user.privacyStatus === 'anonymous') {
            profileData = {
                displayName: user.getDisplayName(),
                isAnonymous: true,
                joinDate: user.createdAt,
                // Don't show username, email, or other private info
            };
        } else {
            profileData = {
                displayName: user.getDisplayName(),
                username: user.username,
                isAnonymous: false,
                joinDate: user.createdAt,
                lastLogin: user.lastLogin
            };
        }

        res.status(200).json({
            success: true,
            message: 'User profile retrieved successfully',
            data: profileData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving user profile',
            error: error.message
        });
    }
};

module.exports = {
    testUsers,
    createTestUser,
    updatePrivacySettings,
    getUserProfile
};