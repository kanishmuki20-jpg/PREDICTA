
import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    department: {
        type: String
    },
    imageUrl: {
        type: String,
        default: ""
    },
    imagePublicId: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

const Student = mongoose.model("Student", studentSchema);

export default Student;
