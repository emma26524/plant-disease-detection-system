const mongoose = require("mongoose");

const detectionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    plant: {
        type: String,
        required: true
    },

    disease: {
        type: String,
        default: "Healthy"
    },

    status: {
        type: String,
        enum: ["Healthy", "Diseased"],
        required: true
    },

    image: {
        type: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Detection", detectionSchema);