
import Task from "../models/Task.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";
import logger from "../utils/logger.js";

// CREATE TASK
export const createTask = async (req, res, next) => {
    try {
        const { title, description, status } = req.body;

        if (!title) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        let attachmentUrl = "";
        let attachmentPublicId = "";

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            attachmentUrl = result.secure_url;
            attachmentPublicId = result.public_id;
        }

        const task = await Task.create({
            title,
            description,
            status,
            attachmentUrl,
            attachmentPublicId,
            user: req.user.id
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

// GET LOGGED-IN USER TASKS
export const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (error) {
        next(error);
    }
};

// GET TASK BY ID
export const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user.id
        });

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
        const updateData = {
            title: req.body.title,
            description: req.body.description,
            status: req.body.status
        };

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);

            updateData.attachmentUrl = result.secure_url;
            updateData.attachmentPublicId = result.public_id;
        }

        Object.keys(updateData).forEach((key) => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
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
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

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
