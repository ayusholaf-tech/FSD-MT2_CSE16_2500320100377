const mongoose = require("mongoose");

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 * Exits the process if the URI is missing or connection fails.
 */
async function connectDB() {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri || mongoUri === "your_mongodb_connection_string") {
        throw new Error(
            "MONGO_URI is not configured in .env. Please add your MongoDB Atlas connection string."
        );
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected Successfully: ${conn.connection.host}`);
    return conn;
}

module.exports = connectDB;
