// Mock leaderboard data (we'll replace with real database later)
const mockLeaderboard = [
    { playerId: 'player1', playerName: 'John', wins: 15, losses: 5, netProfit: 450, totalWagered: 1000 },
    { playerId: 'player2', playerName: 'Sarah', wins: 12, losses: 8, netProfit: 280, totalWagered: 800 },
    { playerId: 'player3', playerName: 'Mike', wins: 10, losses: 10, netProfit: 120, totalWagered: 600 },
    { playerId: 'player4', playerName: 'Anna', wins: 8, losses: 12, netProfit: -80, totalWagered: 500 },
    { playerId: 'player5', playerName: 'Tom', wins: 5, losses: 15, netProfit: -200, totalWagered: 400 }
];

// @desc    Get weekly leaderboard
// @route   GET /api/leaderboard/weekly
// @access  Public
const getWeeklyLeaderboard = async (req, res) => {
    try {
        // Sort by net profit (highest first)
        const sortedLeaderboard = [...mockLeaderboard].sort((a, b) => b.netProfit - a.netProfit);
        
        // Add rank position
        const leaderboardWithRanks = sortedLeaderboard.map((player, index) => ({
            rank: index + 1,
            ...player,
            winRate: Math.round((player.wins / (player.wins + player.losses)) * 100)
        }));

        res.status(200).json({
            success: true,
            message: 'Weekly leaderboard retrieved successfully',
            data: {
                period: 'Weekly',
                updatedAt: new Date().toISOString(),
                leaderboard: leaderboardWithRanks
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving leaderboard',
            error: error.message
        });
    }
};

// @desc    Get all-time leaderboard
// @route   GET /api/leaderboard/all-time
// @access  Public
const getAllTimeLeaderboard = async (req, res) => {
    try {
        // For now, we'll use the same mock data but sort by total wagered
        const sortedLeaderboard = [...mockLeaderboard].sort((a, b) => b.totalWagered - a.totalWagered);
        
        const leaderboardWithRanks = sortedLeaderboard.map((player, index) => ({
            rank: index + 1,
            ...player,
            winRate: Math.round((player.wins / (player.wins + player.losses)) * 100),
            avgBet: Math.round(player.totalWagered / (player.wins + player.losses))
        }));

        res.status(200).json({
            success: true,
            message: 'All-time leaderboard retrieved successfully',
            data: {
                period: 'All Time',
                updatedAt: new Date().toISOString(),
                leaderboard: leaderboardWithRanks
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving leaderboard',
            error: error.message
        });
    }
};

// @desc    Get player stats
// @route   GET /api/leaderboard/player/:playerId
// @access  Public
const getPlayerStats = async (req, res) => {
    try {
        const { playerId } = req.params;
        
        // Find player in mock data
        const player = mockLeaderboard.find(p => p.playerId === playerId);
        
        if (!player) {
            return res.status(404).json({
                success: false,
                message: 'Player not found in leaderboard'
            });
        }

        const totalGames = player.wins + player.losses;
        const winRate = Math.round((player.wins / totalGames) * 100);
        
        // Calculate rank
        const sortedByProfit = [...mockLeaderboard].sort((a, b) => b.netProfit - a.netProfit);
        const rank = sortedByProfit.findIndex(p => p.playerId === playerId) + 1;

        res.status(200).json({
            success: true,
            message: 'Player stats retrieved successfully',
            data: {
                playerId: player.playerId,
                playerName: player.playerName,
                rank: rank,
                stats: {
                    wins: player.wins,
                    losses: player.losses,
                    totalGames: totalGames,
                    winRate: winRate,
                    netProfit: player.netProfit,
                    totalWagered: player.totalWagered,
                    avgBet: Math.round(player.totalWagered / totalGames)
                },
                performance: winRate >= 60 ? 'Excellent' : winRate >= 50 ? 'Good' : 'Needs Improvement'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving player stats',
            error: error.message
        });
    }
};

module.exports = {
    getWeeklyLeaderboard,
    getAllTimeLeaderboard,
    getPlayerStats
};