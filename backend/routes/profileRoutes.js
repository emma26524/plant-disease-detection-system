const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
    getDetectionHistory,
    getProfileStats
} = require("../controllers/profileController");

router.get("/history", authMiddleware, getDetectionHistory);
router.get("/stats", authMiddleware, getProfileStats);

module.exports = router;