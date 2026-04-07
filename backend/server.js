const express = require("express");
// const mongoose = require("mongoose");
const connectDB = require("./config/db");

const cors = require("cors");
require("dotenv").config();
const diseaseRoutes = require("./routes/diseaseRoutes");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/disease", diseaseRoutes);
app.use("/api/profile", profileRoutes);
app.use("/uploads", express.static("uploads"));


app.listen(5000, () => {
    console.log("Server running on port 5000");
});