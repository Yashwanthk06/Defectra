const mongoose = require("mongoose");
const Inspection = require("../models/Inspection");

// Retrieve pending human reviews
const getPendingReviews = async (req, res) => {
    try {
        const reviews = await Inspection.find({
            inspectedBy: req.user._id,
            "humanReview.status": "PENDING"
        })
        .select("-visualizations")
        .sort({ createdAt: 1 })
        .limit(50);

        const total = await Inspection.countDocuments({
            inspectedBy: req.user._id,
            "humanReview.status": "PENDING"
        });

        res.json({
            success: true,
            total,
            reviews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve pending reviews"
        });
    }
};

// Submit human review
const submitReview = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            finalDecision,
            remarks,
            reviewTimeMs
        } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection ID"
            });
        }

        if (!["Normal", "Defective"].includes(finalDecision)) {
            return res.status(400).json({
                success: false,
                message: "Invalid final decision"
            });
        }

        if (
            remarks !== undefined &&
            (typeof remarks !== "string" ||
            remarks.length > 1000)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid remarks"
            });
        }

        if (
            typeof reviewTimeMs !== "number" ||
            !Number.isFinite(reviewTimeMs) ||
            reviewTimeMs < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid review time"
            });
        }

        const inspection = await Inspection.findOneAndUpdate(
            {
                _id: id,
                inspectedBy: req.user._id,
                "humanReview.status": "PENDING"
            },
            {
                $set: {
                    "humanReview.status": "COMPLETED",
                    "humanReview.finalDecision": finalDecision,
                    "humanReview.remarks": remarks || "",
                    "humanReview.reviewTimeMs": reviewTimeMs,
                    "humanReview.reviewedBy": req.user._id,
                    "humanReview.reviewedAt": new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-visualizations");

        if (!inspection) {
            return res.status(404).json({
                success: false,
                message: "Pending inspection not found"
            });
        }

        res.json({
            success: true,
            message: "Human review completed successfully",
            inspection
        });

    } catch (error) {
        console.error("Review error:", error.name);

        res.status(500).json({
            success: false,
            message: "Unable to submit review"
        });
    }
};

module.exports = {
    getPendingReviews,
    submitReview
};