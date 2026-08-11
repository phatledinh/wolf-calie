import axios from "axios";

const instance = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || "http://localhost:8080",
    timeout: 10000,
});

// Request interceptor to add JWT token
instance.interceptors.request.use(
    function (config) {
        // Get token from localStorage
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    function (error) {
        return Promise.reject(error);
    }
);

// Response interceptor to handle responses and errors
instance.interceptors.response.use(
    function (response) {
        // Return the nested data if it's wrapped in ApiResponse
        return response.data && response.data.data !== undefined ? response.data.data : response.data;
    },
    function (error) {
        // Handle authentication errors
        if (error.response?.status === 401) {
            // Clear token
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            
            // Only redirect to login if we're not already there and it's not a login request
            const isLoginRequest = error.config && error.config.url && error.config.url.includes('/login');
            if (window.location.pathname !== "/login" && !isLoginRequest) {
                window.location.href = "/login";
            }
        }

        // Return error response data
        if (error.response?.data) {
            return Promise.reject(error.response.data);
        }

        return Promise.reject(error);
    }
);

export default instance;
