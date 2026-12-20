require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const inspectionRoutes = require("./routes/inspectionRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const connectDB = require("./config/db");

const {
    checkMLHealth,
    getProducts
} = require("./services/mlService");

const app = express();
const PORT = process.env.PORT || 5000;

// ==============================
// Middleware
// ==============================

app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

// API rate limiting
app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: {
        success: false,
        message: "Too many requests. Try again later."
    }
}));

// ==============================
// Authentication routes
// ==============================

app.use("/api/auth", authRoutes);

app.use("/api/inspections", inspectionRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/dashboard", dashboardRoutes);

// ==============================
// Root endpoint
// ==============================

app.get("/", (req, res) => {
    res.json({
        application: "Defectra",
        message: "Backend server is running",
        version: "1.0.0"
    });
});

// ==============================
// Backend and database health
// ==============================

app.get("/api/health", (req, res) => {

    const databaseConnected =
        mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        success: databaseConnected,
        status: databaseConnected ? "healthy" : "degraded",
        service: "Defectra Backend",
        database: databaseConnected
            ? "connected"
            : "disconnected"
    });
});

// ==============================
// ML service health
// ==============================

app.get("/api/ml/health", async (req, res) => {
    try {
        const result = await checkMLHealth();

        res.json({
            success: true,
            ml_service: result
        });

    } catch (error) {
        res.status(503).json({
            success: false,
            message: "ML service is unavailable"
        });
    }
});

// ==============================
// Available product categories
// ==============================

app.get("/api/products", async (req, res) => {
    try {
        const result = await getProducts();

        res.json({
            success: true,
            ...result
        });

    } catch (error) {
        res.status(503).json({
            success: false,
            message: "Unable to retrieve products"
        });
    }
});

// ==============================
// Invalid routes
// ==============================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// ==============================
// Global error handler
// ==============================

app.use((err, req, res, next) => {

    console.error("Server error:", err.name);
    if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
        success: false,
        message: "Image must not exceed 10 MB"
    });
}

if (err.name === "MulterError") {
    return res.status(400).json({
        success: false,
        message: "Invalid image upload"
    });
}
    res.status(err.status || 500).json({
        success: false,
        message: "Request could not be processed"
    });
});

// ==============================
// Start application
// ==============================

const startServer = async () => {

    if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 32
    ) {
        console.error("Missing or insufficient JWT_SECRET");
        process.exit(1);
    }

    await connectDB();

    app.listen(process.env.PORT || PORT, "0.0.0.0", () => {
        console.log("==============================");
        console.log("Defectra Backend Started");
        console.log(`Port: ${PORT}`);
        console.log(`ML API: ${process.env.ML_API_URL}`);
        console.log("==============================");
    });
};

startServer();
