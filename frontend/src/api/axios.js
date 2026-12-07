import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

API.interceptors.response.use(
    (response) => response,
    (error) => {
        const isPublicAuthRequest = /^\/auth\/(login|register)(?:$|\?)/.test(error.config?.url || "");
        if (error.response?.status === 401 && !isPublicAuthRequest) {
            // Remove the invalid/expired token
            localStorage.removeItem("token");

            // Redirect to login
            window.location.href = "/login";
        }

        return Promise.reject(error);
    }
);

export default API;
