const User = require('../models/User');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const register = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            password,
            confirmPassword
        } = req.body;

        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // if (!email.includes("@")) {
        //     return res.status(400).json({
        //         message: "Invalid email format"
        //     });
        // }
        if (!emailRegex.test(email)) {
    return res.status(400).json({
        message: "Invalid email format"
    });
}

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword
        });

        const userData = user.toObject();
        delete userData.password;
        delete userData.__v;

        res.status(201).json({
            message: "Account created successfully",
            user: userData
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const login = async (req, res) => {

    try {    
        const { email, password } = req.body;
if (!email || !password) {
    return res.status(400).json({
        message: "Email and password are required"
    });
}
// if (!email.includes("@")) {
//     return res.status(400).json({
//         message: "Invalid email format"
//     });
// }
// const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailRegex.test(email)) {
    return res.status(400).json({
        message: "Invalid email format"
    });
}
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // res.status(200).json({
        //     message: "Login successful",
        //     token,
        //     user
        // });
        const userData = user.toObject();
        delete userData.password;
        delete userData.__v;

        res.status(200).json({
            message: "Login successful",
            token,
            user: userData
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const forgotPassword = async (req, res) => {
    
    try {
        const { email } = req.body;
if (!email) {
    return res.status(400).json({
        message: "Email is required"
    });
}
// if (!email.includes("@")) {
//     return res.status(400).json({
//         message: "Invalid email format"
//     });
// }
if (!emailRegex.test(email)) {
    return res.status(400).json({
        message: "Invalid email format"
    });
}
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "Email not found"
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetToken = resetToken;
        user.resetTokenExpiry = Date.now() + 3600000; // 1 hour

        await user.save();

        res.status(200).json({
            message: "Reset link generated successfully",
            resetLink: `http://localhost:3000/reset-password/${resetToken}`
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const resetPassword = async (req, res) => {
   
    try { 
        const { token } = req.params;
        const { password, confirmPassword } = req.body;
if (!password || !confirmPassword) {
    return res.status(400).json({
        message: "All fields are required"
    });
}
if (password.length < 8) {
    return res.status(400).json({
        message: "Password must be at least 8 characters"
    });
}
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        const user = await User.findOne({
            resetToken: token,
            resetTokenExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired token"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;
        user.resetToken = null;
        user.resetTokenExpiry = null;

        await user.save();

        res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const getProfile = async (req, res) => {
    try {
        //const user = await User.findById(req.userId).select("-password");
        const user = await User.findById(req.userId).select("-password -__v");
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
    return res.status(404).json({
        message: "User not found"
    });
}

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        res.status(200).json({
            message: "Password changed successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const updateProfile = async (req, res) => {
    
    try {
        const {
            firstName,
            lastName,
            email,
            role,
            country,
            city,
            phone
        } = req.body;
if (!firstName || !lastName || !email) {
    return res.status(400).json({
        message: "Required fields are missing"
    });
}
// if (!email.includes("@")) {
//     return res.status(400).json({
//         message: "Invalid email format"
//     });
// }
if (!emailRegex.test(email)) {
    return res.status(400).json({
        message: "Invalid email format"
    });
}
        const updateData = {
            firstName,
            lastName,
            email,
            role,
            country,
            city,
            phone
        };

        // 
        if (req.file) {
            updateData.profileImage = req.file.filename;
        }
        const existingUser = await User.findOne({
    email,
    _id: { $ne: req.userId }
});

if (existingUser) {
    return res.status(400).json({
        message: "Email already exists"
    });
}
        const user = await User.findByIdAndUpdate(
            req.userId,
            updateData,
            { new: true }
        ).select("-password -__v")
        // .select("-password");

        res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
module.exports = {
    register,
    login,
    forgotPassword,
    resetPassword,
    getProfile,
    updateProfile,
    changePassword
};