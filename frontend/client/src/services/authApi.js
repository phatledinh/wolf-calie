import axios from "./axios_customize";

// User registration
const register = (userData) => {
    const URL_BACKEND = "/api/v1/auth/register";
    return axios.post(URL_BACKEND, userData);
};

// User login
const login = (credentials) => {
    const URL_BACKEND = "/api/v1/auth/login";
    return axios.post(URL_BACKEND, credentials);
};

// Get current user (requires authentication)
const getCurrentUser = () => {
    const URL_BACKEND = "/api/v1/auth/me";
    return axios.get(URL_BACKEND);
};

// Update user profile (requires authentication)
const updateProfile = (userData) => {
    const URL_BACKEND = "/api/v1/auth/profile";
    return axios.put(URL_BACKEND, userData);
};

// Change password (requires authentication)
const changePassword = (passwordData) => {
    const URL_BACKEND = "/api/v1/auth/change-password";
    return axios.put(URL_BACKEND, passwordData);
};

export { register, login, getCurrentUser, updateProfile, changePassword };

