
import { io } from "socket.io-client";

const apiBaseURL = import.meta.env.VITE_API_URL
    || (import.meta.env.DEV ? "http://localhost:5000/api" : "");
const socketURL = import.meta.env.VITE_SOCKET_URL
    || apiBaseURL.replace(/\/api\/?$/, "");

if (!socketURL) {
    throw new Error("VITE_API_URL or VITE_SOCKET_URL must be configured for production");
}

if (import.meta.env.PROD && !socketURL.startsWith("https://")) {
    throw new Error("VITE_SOCKET_URL must use HTTPS in production");
}

const socket = io(socketURL, {
    withCredentials: true,
    autoConnect: false
});

export default socket;
