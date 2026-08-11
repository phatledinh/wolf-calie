import axios from "./axios_customize";

// Upload image file
const uploadImage = (file) => {
    const URL_BACKEND = "/upload/image";
    const formData = new FormData();
    formData.append("file", file);

    return axios.post(URL_BACKEND, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

// Upload multiple images
const uploadImages = (files) => {
    const URL_BACKEND = "/upload/images";
    const formData = new FormData();

    files.forEach((file, index) => {
        formData.append(`files`, file);
    });

    return axios.post(URL_BACKEND, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export { uploadImage, uploadImages };

