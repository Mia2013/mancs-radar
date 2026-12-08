import axios from "axios";

export const controllers = {
    AUTH: "Auth",
    BREEDS: "Breeds",
    DOGS: "Dogs",
};

export const endpoints = {
    registerUser: `${controllers.AUTH}/register`,
    loginUser: `${controllers.AUTH}/login`,
    updateUser: `${controllers.AUTH}/update`,
    getUser: `${controllers.AUTH}/getuser`,
    getBreeds: `${controllers.BREEDS}/getAll`,
    getDogs: controllers.DOGS,
    createDogReport: controllers.DOGS,
};

export const instance = axios.create({
    baseURL: "https://localhost:7032/api",
    headers: {
        "Content-Type": "application/json",
    },
});

export const getData = async (endpoint, query = {}) => {
    try {
        const result = await instance.get(`/${endpoint}`, { params: query, paramsSerializer: { indexes: null } });
        return result.data;
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(errorMessage);
    }
};

export const postData = async (endpoint, data) => {
    try {
        const result = await instance.post(endpoint, data);
        return result.data;
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(errorMessage);
    }
};

export const putData = async (endpoint, data) => {
    try {
        const result = await instance.put(endpoint, data);
        return result.data;
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(errorMessage);
    }
};

export const deleteData = async (endpoint, query) => {
    try {
        const result = await instance.delete(`/${endpoint}`, { params: query });
        return result.data;
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(errorMessage);
    }
};



export const searchPlace = async (text) => {
    try {
        const result = await axios.get("https://nominatim.openstreetmap.org/search", {
            params: { q: text, format: "json", limit: 1, countrycodes: "hu", "accept-language": "hu" },
        });
        return result.data[0] || null;
    } catch (error) {
        throw new Error(error.message);
    }
};
