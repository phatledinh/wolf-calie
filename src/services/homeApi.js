import axios from "./axios_customize";

const getHomeData = () => {
    const URL_BACKEND = `/api/pages/home-data`;
    return axios.get(URL_BACKEND);
};
export { getHomeData };
