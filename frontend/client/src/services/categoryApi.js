import axios from "./axios_customize";

// Get all categories
const fetchAllCategoryAPI = () => {
    const URL_BACKEND = "/api/v1/categories";
    return axios.get(URL_BACKEND);
};

// Get parent categories only
const getParentCategories = () => {
    const URL_BACKEND = "/api/v1/categories/parents";
    return axios.get(URL_BACKEND);
};

// Get category by ID
const getCategoryById = (id) => {
    const URL_BACKEND = `/api/v1/categories/${id}`;
    return axios.get(URL_BACKEND);
};

// Get category by slug
const getCategoryBySlug = (slug) => {
    const URL_BACKEND = `/api/v1/categories/slug/${slug}`;
    return axios.get(URL_BACKEND);
};

// Get child categories
const getChildCategories = (parentId) => {
    const URL_BACKEND = `/api/v1/categories/parent/${parentId}`;
    return axios.get(URL_BACKEND);
};

// Search categories
const searchCategories = (name) => {
    const URL_BACKEND = `/api/v1/categories/search?name=${encodeURIComponent(name)}`;
    return axios.get(URL_BACKEND);
};

export {
    fetchAllCategoryAPI,
    getParentCategories,
    getCategoryById,
    getCategoryBySlug,
    getChildCategories,
    searchCategories,
};
