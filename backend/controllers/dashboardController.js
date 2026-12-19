const Inspection = require("../models/Inspection");

const getDashboard = async (req, res) => {
    try {

        const userId = req.user._id;

        const [summary] = await Inspection.aggregate([

            {
                $match: {
                    inspectedBy: userId
                }
            },

            {
                $group: {
                    _id: null,

                    totalInspections: {
                        $sum: 1
                    },

                    aiDefective: {
                        $sum: {
                            $cond: [
                                { $eq: ["$prediction", "Defective"] },
                                1, 0
                            ]
                        }
                    },

                    aiNormal: {
                        $sum: {
                            $cond: [
                                { $eq: ["$prediction", "Normal"] },
                                1, 0
                            ]
                        }
                    },

                    autoPassed: {
                        $sum: {
                            $cond: [
                                { $eq: ["$decision", "AUTO_PASS"] },
                                1, 0
                            ]
                        }
                    },

                    defectFlagged: {
                        $sum: {
                            $cond: [
                                { $eq: ["$decision", "DEFECT_FLAGGED"] },
                                1, 0
                            ]
                        }
                    },

                    humanReviewRequired: {
                        $sum: {
                            $cond: [
                                { $eq: ["$decision", "HUMAN_REVIEW"] },
                                1, 0
                            ]
                        }
                    },

                    pendingReviews: {
                        $sum: {
                            $cond: [
                                {
                                    $eq: [
                                        "$humanReview.status",
                                        "PENDING"
                                    ]
                                },
                                1, 0
                            ]
                        }
                    },

                    completedReviews: {
                        $sum: {
                            $cond: [
                                {
                                    $eq: [
                                        "$humanReview.status",
                                        "COMPLETED"
                                    ]
                                },
                                1, 0
                            ]
                        }
                    },

                    averageInferenceTime: {
                        $avg: "$inspection_time_ms"
                    }
                }
            }
        ]);

        const stats = summary || {
            totalInspections: 0,
            aiDefective: 0,
            aiNormal: 0,
            autoPassed: 0,
            defectFlagged: 0,
            humanReviewRequired: 0,
            pendingReviews: 0,
            completedReviews: 0,
            averageInferenceTime: 0
        };

        delete stats._id;

        const total = stats.totalInspections;

        const defectRate = total
            ? (stats.aiDefective / total) * 100
            : 0;

        const reviewRate = total
            ? (stats.humanReviewRequired / total) * 100
            : 0;

        const potentialWorkloadReduction = total
            ? (
                (stats.autoPassed + stats.defectFlagged)
                / total
            ) * 100
            : 0;

        // Product-wise statistics
        const productStatistics = await Inspection.aggregate([

            {
                $match: {
                    inspectedBy: userId
                }
            },

            {
                $group: {
                    _id: "$product",

                    total: {
                        $sum: 1
                    },

                    defective: {
                        $sum: {
                            $cond: [
                                { $eq: ["$prediction", "Defective"] },
                                1, 0
                            ]
                        }
                    },

                    normal: {
                        $sum: {
                            $cond: [
                                { $eq: ["$prediction", "Normal"] },
                                1, 0
                            ]
                        }
                    },

                    averageInferenceTime: {
                        $avg: "$inspection_time_ms"
                    }
                }
            },

            {
                $sort: {
                    total: -1
                }
            }
        ]);

        // Recent inspection activity
        const recentInspections = await Inspection.find({
            inspectedBy: userId
        })
        .select("-visualizations")
        .sort({ createdAt: -1 })
        .limit(5);

        res.json({
            success: true,

            summary: {
                ...stats,

                defectRate: Number(defectRate.toFixed(2)),

                reviewRate: Number(reviewRate.toFixed(2)),

                potentialWorkloadReduction: Number(
                    potentialWorkloadReduction.toFixed(2)
                ),

                averageInferenceTime: Number(
                    stats.averageInferenceTime.toFixed(2)
                )
            },

            productStatistics,

            recentInspections
        });

    } catch (error) {

        console.error("Dashboard error:", error.name);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard analytics"
        });
    }
};

module.exports = {
    getDashboard
};