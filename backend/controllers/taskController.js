
import Task from "../models/Task.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";
import logger from "../utils/logger.js";

// CREATE TASK
export const createTask = async (req, res, next) => {
    try {
        let attachmentUrl = "";
        let attachmentPublicId = "";

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            attachmentUrl = result.secure_url;
            attachmentPublicId = result.public_id;
        }

        const task = await Task.create({
            ...req.body,
            attachmentUrl,
            attachmentPublicId
        });

        const activity = {
            type: "task_created",
            message: `New task created: ${task.title}`,
            taskId: task._id,
            createdAt: new Date()
        };

        const io = req.app.get("io");

        if (io) {
            io.emit("workspace_activity", activity);
        }

        logger.info(activity.message);

        res.status(201).json(task);

    } catch (error) {
        logger.error(`Create task failed: ${error.message}`);
        next(error);
    }
};

// GET ALL TASKS
export const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find();
        res.status(200).json(tasks);

    } catch (error) {
        next(error);
    }
};

// GET TASK BY ID
export const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(task);

    } catch (error) {
        next(error);
    }
};

// UPDATE TASK
export const updateTask = async (req, res, next) => {
    try {
        const updateData = { ...req.body };

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);

            updateData.attachmentUrl = result.secure_url;
            updateData.attachmentPublicId = result.public_id;
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const activity = {
            type: "task_updated",
            message: `Task updated: ${task.title}`,
            taskId: task._id,
            createdAt: new Date()
        };

        const io = req.app.get("io");

        if (io) {
            io.emit("workspace_activity", activity);
        }

        logger.info(activity.message);

        res.status(200).json(task);

    } catch (error) {
        logger.error(`Update task failed: ${error.message}`);
        next(error);
    }
};

// DELETE TASK
export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const activity = {
            type: "task_deleted",
            message: `Task deleted: ${task.title}`,
            taskId: task._id,
            createdAt: new Date()
        };

        const io = req.app.get("io");

        if (io) {
            io.emit("workspace_activity", activity);
        }

        logger.info(activity.message);

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        logger.error(`Delete task failed: ${error.message}`);
        next(error);
    }
};
