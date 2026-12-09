
import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { resolve } from "path";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "url";

import studentRoutes from "./routes/studentRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

import errorHandler from "./middleware/errorHandler.js";
import connectDB from "./config/db.js";
import logger from "./utils/logger.js";

const app = express();
const httpServer = createServer(app);

const PORT = process.env.PORT || 5000;

// Socket.io setup
const io = new Server(httpServer, {
    cors: {
        origin: [
            "http://localhost:5173",
            "http://localhost:5174"
        ],
        credentials: true
    }
});

app.set("io", io);

// Middleware
app.use(helmet());

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Socket authentication
io.use((socket, next) => {
    try {
        const cookies = socket.handshake.headers.cookie || "";
        const token = cookies
            .split("; ")
            .find(row => row.startsWith("token="))
            ?.split("=")[1];

        if (!token) {
            return next(new Error("Authentication required"));
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        socket.user = decoded;
        next();

    } catch (error) {
        next(new Error("Invalid authentication"));
    }
});

// Socket connection
io.on("connection", (socket) => {
    console.log("Authenticated user connected:", socket.user.id);

    logger.info("Socket user connected", {
        userId: socket.user.id
    });

    // Notification Chat
    socket.on("chat_message", (data) => {
        if (!data.message || !data.message.trim()) {
            return;
        }

        const chatData = {
            message: data.message.trim(),
            sender: socket.user.id || socket.user._id,
            createdAt: new Date()
        };

        io.emit("chat_message", chatData);

        logger.info("Chat message sent", {
            userId: socket.user.id,
            message: chatData.message
        });
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.user.id);

        logger.info("Socket user disconnected", {
            userId: socket.user.id
        });
    });
});

// Home route
app.get("/", (req, res) => {
    res.send("Predicta Backend Server Running");
});

// API routes
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/ai", aiRoutes);

// Global error handler
app.use(errorHandler);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    connectDB();

    httpServer.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

export { app, io };
