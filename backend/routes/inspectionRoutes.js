const express = require("express");

const {
    createInspection,
    getInspections,
    getInspectionById
} = require("../controllers/inspectionController");

const {
    protect
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// All inspection routes require authentication
router.use(protect);

// Create inspection
router.post(
    "/",
    upload.single("file"),
    createInspection
);

// Get inspection history
router.get("/", getInspections);

// Get individual inspection
router.get("/:id", getInspectionById);

module.exports = router;