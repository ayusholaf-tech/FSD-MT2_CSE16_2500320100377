require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(express.json());

// Root health-check endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        message: "E-Commerce Product & Order Management REST API is running"
    });
});

// API routes
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Basic error handling middleware (including malformed JSON payloads)
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON payload" });
    }
    console.error("Unhandled Error:", err.message);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error"
    });
});

// Connect to MongoDB first, then start the Express server
async function startServer() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    }
}

startServer();
