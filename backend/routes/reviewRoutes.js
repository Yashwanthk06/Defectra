const express = require("express");

const {
    getPendingReviews,
    submitReview
} = require("../controllers/reviewController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/pending", getPendingReviews);

router.patch("/:id", submitReview);

module.exports = router;