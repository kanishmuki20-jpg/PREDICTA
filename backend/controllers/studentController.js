
import Student from "../models/Students.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

export const addStudent = async (req, res, next) => {
    try {
        let imageUrl = "";
        let imagePublicId = "";

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            imageUrl = result.secure_url;
            imagePublicId = result.public_id;
        }

        const student = await Student.create({
            ...req.body,
            imageUrl,
            imagePublicId
        });

        res.status(201).json({
            success: true,
            message: "Student added successfully",
            student
        });
    } catch (error) {
        next(error);
    }
};

export const getStudents = async (req, res, next) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (error) {
        next(error);
    }
};
