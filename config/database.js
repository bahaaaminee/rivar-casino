// Import mongoose library (database helper)
const mongoose = require('mongoose');

// Create connection function
const connectDB = async () => {
    try {
        // Try to connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        
        // If successful, show this message
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        // If connection fails, show error and stop the app
        console.error('Database connection error:', error);
        process.exit(1); // This stops the Node.js app
    }
};

// Export the function so other files can use it
module.exports = connectDB;