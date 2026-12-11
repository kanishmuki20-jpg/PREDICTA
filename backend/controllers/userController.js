
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";

// REGISTER USER
export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        logger.info(`New user registered: ${user.email}`);

        res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        logger.error(`Registration failed: ${error.message}`);
        next(error);
    }
};

// LOGIN USER
export const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            logger.warn(`Login failed for email: ${email}`);

            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            logger.warn(`Login failed for email: ${email}`);

            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT_SECRET is missing in environment"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        logger.info(`User logged in: ${user.email}`);

        res.status(200).json({
            success: true,
            message: "Login successful"
        });

    } catch (error) {
        logger.error(`Login error: ${error.message}`);
        next(error);
    }
};

// GET LOGGED-IN USER PROFILE
export const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        logger.error(`Profile error: ${error.message}`);
        next(error);
    }
};

// LOGOUT USER
export const logoutUser = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    });

    logger.info("User logged out");

    res.status(200).json({
        success: true,
        message: "Logout successful"
    });
};

// CREATE USER
export const createUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        logger.info(`User created: ${user.email}`);

        res.status(201).json({
            message: "User created successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        logger.error(`Create user error: ${error.message}`);
        next(error);
    }
};

// GET ALL USERS
export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find().select("-password");

        logger.info("All users fetched");

        res.status(200).json(users);

    } catch (error) {
        logger.error(`Get users error: ${error.message}`);
        next(error);
    }
};

// GET USER BY ID
export const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        logger.error(`Get user error: ${error.message}`);
        next(error);
    }
};

// UPDATE USER
export const updateUser = async (req, res, next) => {
    try {
        const updateData = { ...req.body };

        if (updateData.password) {
            updateData.password = await bcrypt.hash(
                updateData.password,
                10
            );
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        logger.info(`User updated: ${user.email}`);

        res.status(200).json({
            message: "User updated successfully",
            user
        });

    } catch (error) {
        logger.error(`Update user error: ${error.message}`);
        next(error);
    }
};

// DELETE USER
export const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        logger.info(`User deleted: ${user.email}`);

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        logger.error(`Delete user error: ${error.message}`);
        next(error);
    }
};


// UPDATE LOGGED-IN USER BUSINESS PROFILE
export const updateBusinessProfile = async (req, res, next) => {
    try {
        const {
            businessName,
            businessType,
            startingRevenue,
            monthlySales
        } = req.body;

        if (!businessName || !businessType) {
            return res.status(400).json({
                message: "Business name and type are required"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                businessName,
                businessType,
                startingRevenue,
                monthlySales
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Business profile updated successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};
