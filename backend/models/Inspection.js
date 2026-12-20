const mongoose = require("mongoose");

const inspectionSchema = new mongoose.Schema({

    inspectedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    product: {
        type: String,
        enum: ["bottle", "metal_nut", "tile"],
        required: true
    },

    model: {
        type: String,
        default: "PatchCore-inspired"
    },

    prediction: {
        type: String,
        enum: ["Normal", "Defective"],
        required: true
    },

    anomaly_score: {
        type: Number,
        required: true,
        min: 0
    },

    threshold: {
        type: Number,
        required: true,
        validate: value => value > 0
    },

    normalized_score: {
        type: Number,
        required: true,
        min: 0
    },

    inspection_time_ms: {
        type: Number,
        required: true,
        min: 0
    },

    decision: {
        type: String,
        enum: [
            "AUTO_PASS",
            "HUMAN_REVIEW",
            "DEFECT_FLAGGED"
        ],
        required: true
    },

    risk_level: {
        type: String,
        enum: ["LOW", "MEDIUM", "HIGH"],
        required: true
    },

    requires_human_review: {
        type: Boolean,
        required: true
    },

    reason: {
        type: String
    },

    lower_boundary: {
        type: Number,
        required: true
    },

    upper_boundary: {
        type: Number,
        required: true
    },

    visualizations: {

        original_image: String,

        heatmap: String,

        overlay: String

    },

    humanReview: {

        status: {
            type: String,
            enum: [
                "NOT_REQUIRED",
                "PENDING",
                "COMPLETED"
            ],
            default: function () {
                return this.requires_human_review
                    ? "PENDING"
                    : "NOT_REQUIRED";
            }
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        finalDecision: {
            type: String,
            enum: ["Normal", "Defective"]
        },

        remarks: {
            type: String,
            maxlength: 1000
        },

        reviewTimeMs: {
            type: Number,
            min: 0
        },

        reviewedAt: Date

    }

}, {
    timestamps: true
});

inspectionSchema.index({
    inspectedBy: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "Inspection",
    inspectionSchema
);