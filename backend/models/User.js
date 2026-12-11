
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },

    // Business Profile
    businessName: {
        type: String,
        default: ""
    },
    businessType: {
        type: String,
        default: ""
    },
    startingRevenue: {
        type: Number,
        default: 0,
        min: 0
    },
    monthlySales: {
        type: Number,
        default: 0,
        min: 0
    }

}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);

export default User;
