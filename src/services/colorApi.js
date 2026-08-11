import axios from "./axios_customize";

// Get all colors
const getAllColors = () => {
    const URL_BACKEND = "/colors";
    return axios.get(URL_BACKEND);
};

// Get color by ID
const getColorById = (id) => {
    const URL_BACKEND = `/colors/${id}`;
    return axios.get(URL_BACKEND);
};

// Get color by name
const getColorByName = (name) => {
    const URL_BACKEND = `/colors/name/${encodeURIComponent(name)}`;
    return axios.get(URL_BACKEND);
};

// Get color by hex
const getColorByHex = (hex) => {
    const URL_BACKEND = `/colors/hex/${encodeURIComponent(hex)}`;
    return axios.get(URL_BACKEND);
};

export { getAllColors, getColorById, getColorByName, getColorByHex };

