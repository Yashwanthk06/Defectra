const mongoose = require("mongoose");
const Inspection = require("../models/Inspection");
const { predictImage } = require("../services/mlService");

const PRODUCTS = ["bottle", "metal_nut", "tile"];

// Create a new inspection
const createInspection = async (req, res) => {
    try {
        const { product } = req.body || {};

        if (!PRODUCTS.includes(product)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product category"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Product image is required"
            });
        }

        // Send image to Python ML API
        const result = await predictImage(req.file, product);

        if (!result.success) {
            return res.status(502).json({
                success: false,
                message: "ML prediction failed"
            });
        }

        // Store inspection in MongoDB
        const inspection = await Inspection.create({

            inspectedBy: req.user._id,

            product: result.product,
            model: result.model,
            prediction: result.prediction,

            anomaly_score: result.anomaly_score,
            threshold: result.threshold,
            normalized_score: result.normalized_score,
            inspection_time_ms: result.inspection_time_ms,

            decision: result.decision,
            risk_level: result.risk_level,
            requires_human_review: result.requires_human_review,
            reason: result.reason,

            lower_boundary: result.lower_boundary,
            upper_boundary: result.upper_boundary,

            visualizations: result.visualizations,

            humanReview: {
                status: result.requires_human_review
                    ? "PENDING"
                    : "NOT_REQUIRED"
            }
        });

        res.status(201).json({
            success: true,
            message: "Inspection completed successfully",
            inspection
        });

    } catch (error) {

        console.error("Inspection error:", error.name);

        if (error.response?.status === 400) {
            return res.status(400).json({
                success: false,
                message: "Invalid image or product category"
            });
        }

        if (error.response?.status === 413) {
            return res.status(413).json({
                success: false,
                message: "Image is too large"
            });
        }

        if (error.isAxiosError) {
            return res.status(503).json({
                success: false,
                message: "ML service is unavailable or failed"
            });
        }

        res.status(500).json({
            success: false,
            message: "Inspection failed"
        });
    }
};

// Get inspection history
const getInspections = async (req, res) => {
    try {
        const page = Math.max(
            1, parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const filter = {
            inspectedBy: req.user._id
        };

        if (req.query.product) {
            if (!PRODUCTS.includes(req.query.product)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product category"
                });
            }

            filter.product = req.query.product;
        }

        const inspections = await Inspection.find(filter)
            .select("-visualizations")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Inspection.countDocuments(filter);

        res.json({
            success: true,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            inspections
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve inspections"
        });
    }
};

// Get individual inspection
const getInspectionById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection ID"
            });
        }

        const inspection = await Inspection.findOne({
            _id: req.params.id,
            inspectedBy: req.user._id
        });

        if (!inspection) {
            return res.status(404).json({
                success: false,
                message: "Inspection not found"
            });
        }

        res.json({
            success: true,
            inspection
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve inspection"
        });
    }
};

module.exports = {
    createInspection,
    getInspections,
    getInspectionById
};