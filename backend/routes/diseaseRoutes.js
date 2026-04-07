const express = require("express");
const router = express.Router();
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const Detection = require("../models/Detection");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

router.post("/detect", authMiddleware, upload.single("image"), async (req, res) => {
    try {
        
        if (!req.file) {
    return res.status(400).json({
        message: "Image is required"
    });
}
        const result = {
            plant: "Apple",
            disease: "Cedar Apple Rust",
            description:
                "A fungal disease producing bright orange spots on leaves.",
            treatment:
                "Apply fungicide every 7–14 days.",
            prevention:
                "Use resistant varieties."
        };

        // 
        const status = result.disease === "Healthy" ? "Healthy" : "Diseased";

        // db
        const detection = await Detection.create({
            userId: req.userId,
            plant: result.plant,
            disease: result.disease,
            status,
            image: req.file.filename
        });

        res.status(200).json({
            message: "Detection successful",
            result,
            detection
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;


/*login
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OWNiMWNjZWViMWFkYjllODY4YTMzNDkiLCJpYXQiOjE3NzQ5NjMxNjMsImV4cCI6MTc3NTU2Nzk2M30.UPOVi1C4OvOCdI5rKybdk69zTTiUgSoZkDP7_n9Wcfk
*/