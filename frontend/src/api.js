
import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL
    || (import.meta.env.DEV ? "http://localhost:5000/api" : "");

if (!baseURL) {
    throw new Error("VITE_API_URL must be configured for production");
}

if (import.meta.env.PROD && !baseURL.startsWith("https://")) {
    throw new Error("VITE_API_URL must use HTTPS in production");
}

const api = axios.create({
    baseURL,
    withCredentials: true
});

export default api;
