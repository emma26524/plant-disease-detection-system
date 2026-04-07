const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },

    lastName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    resetToken: {
        type: String,
        default: null
    },

    resetTokenExpiry: {
        type: Date,
        default: null
    },
    
profileImage: {
    type: String,
    default: null
},

role: {
    type: String,
    default: ""
},

country: {
    type: String,
    default: ""
},

city: {
    type: String,
    default: ""
},

phone: {
    type: String,
    default: ""
},
    
}, {
    timestamps: true
});

module.exports = mongoose.model("User", userSchema);