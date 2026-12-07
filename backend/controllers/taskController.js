
import Task from "../models/Task.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

// Create Task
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

        res.status(201).json(task);
    } catch (error) {
        next(error);
    }
};

// Get All Tasks
export const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find();
        res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
};

// Get Task By ID
export const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

// Update Task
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
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

// Delete Task
export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
        next(error);
    }
};
