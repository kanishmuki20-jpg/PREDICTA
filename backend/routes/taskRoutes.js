
import express from "express";

import {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} from "../controllers/taskController.js";

import upload from "../middleware/upload.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All task routes require login
router.use(authMiddleware);

router.post("/", upload.single("file"), createTask);
router.get("/", getTasks);
router.get("/:id", getTaskById);
router.put("/:id", upload.single("file"), updateTask);
router.delete("/:id", deleteTask);

export default router;
