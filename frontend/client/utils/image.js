const baseURL = import.meta.env.VITE_IMAGE_URL;

export function getImageUrl(path) {
    if (!path) return null;
    let imgStr = typeof path === 'object' ? path.imageUrl || path.image : path;
    if (!imgStr) return null;
    return baseURL + imgStr;
}
