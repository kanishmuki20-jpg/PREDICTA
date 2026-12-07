
import express from "express";

import {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} from "../controllers/taskController.js";

import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/", upload.single("file"), createTask);
router.get("/", getTasks);
router.get("/:id", getTaskById);
router.put("/:id", upload.single("file"), updateTask);
router.delete("/:id", deleteTask);

export default router;
