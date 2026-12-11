
import express from "express";

import {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    registerUser,
    loginUser,
    getProfile,
    logoutUser,
    updateBusinessProfile
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Registration and Login
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// Logged-in User APIs
router.get("/profile", authMiddleware, getProfile);
router.put("/business-profile", authMiddleware, updateBusinessProfile);

// User CRUD
router.post("/", createUser);
router.get("/", getUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
