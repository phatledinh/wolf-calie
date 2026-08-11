import axios from "./axios_customize";

// Get all products with pagination
const getAllProducts = (
    page = 0,
    size = 10,
    sortBy = "id",
    sortDir = "desc"
) => {
    const URL_BACKEND = `/api/v1/products?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`;
    return axios.get(URL_BACKEND);
};

// Get products by category ID
const getProductByCategory = (categoryId, page = 0, size = 10) => {
    const URL_BACKEND = `/api/v1/products/category/${categoryId}?page=${page}&size=${size}`;
    return axios.get(URL_BACKEND);
};

// Get product by slug
const getProductBySlug = (slug) => {
    const URL_BACKEND = `/api/v1/products/slug/${slug}`;
    return axios.get(URL_BACKEND);
};

// Get product by ID
const getProductById = (id) => {
    const URL_BACKEND = `/api/v1/products/${id}`;
    return axios.get(URL_BACKEND);
};

// Search products
const searchProducts = (query) => {
    const URL_BACKEND = `/api/v1/products/search?q=${encodeURIComponent(query)}`;
    return axios.get(URL_BACKEND);
};

// Get products on sale
const getProductsOnSale = (page = 0, size = 10) => {
    const URL_BACKEND = `/api/v1/products/sale?page=${page}&size=${size}`;
    return axios.get(URL_BACKEND);
};

// Get latest products
const getLatestProducts = (page = 0, size = 10) => {
    const URL_BACKEND = `/api/v1/products/latest?page=${page}&size=${size}`;
    return axios.get(URL_BACKEND);
};

// Get products by brand
const getProductsByBrand = (brand) => {
    const URL_BACKEND = `/api/v1/products/brand/${encodeURIComponent(brand)}`;
    return axios.get(URL_BACKEND);
};

// Get related products (products from same category)
const getRelatedProduct = (categoryId, excludeId = null, limit = 4) => {
    const URL_BACKEND = `/api/v1/products/category/${categoryId}?page=0&size=${limit}`;
    return axios.get(URL_BACKEND);
};

export {
    getAllProducts,
    getProductByCategory,
    getProductBySlug,
    getProductById,
    searchProducts,
    getProductsOnSale,
    getLatestProducts,
    getProductsByBrand,
    getRelatedProduct,
};
