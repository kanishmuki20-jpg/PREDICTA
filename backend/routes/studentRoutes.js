
import express from "express";
import upload from "../middleware/upload.js";
import {
    addStudent,
    getStudents
} from "../controllers/studentController.js";

const router = express.Router();

router.post("/", upload.single("image"), addStudent);
router.get("/", getStudents);

export default router;
