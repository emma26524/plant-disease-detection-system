const Detection = require("../models/Detection");

const getDetectionHistory = async (req, res) => {
    try {
        const history = await Detection.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        const formattedHistory = history.map(item => ({
            ...item._doc,
            date: item.createdAt.toISOString().split("T")[0]
        }));

        res.status(200).json({
            message: "History fetched successfully",
            history: formattedHistory
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getProfileStats = async (req, res) => {
    try {
        const total = await Detection.countDocuments({
            userId: req.userId
        });

        const diseased = await Detection.countDocuments({
            userId: req.userId,
            status: "Diseased"
        });

        const healthy = await Detection.countDocuments({
            userId: req.userId,
            status: "Healthy"
        });

        res.status(200).json({
            message: "Stats fetched successfully",
            total,
            diseased,
            healthy
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDetectionHistory,
    getProfileStats
};