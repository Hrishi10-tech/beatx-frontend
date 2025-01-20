import axios from "axios";
import qs from "qs"; // Import qs library

export const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/ibeat-api/v1`;


// Create an Axios instance with a default base URL and headers
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "content-type": "application/json",
  },
  paramsSerializer: params => qs.stringify(params, { arrayFormat: "repeat" }), // Use 'repeat' format
});

// Add a request interceptor to dynamically include the IdToken
apiClient.interceptors.request.use(
  (config) => {
    const IdToken = sessionStorage.getItem("IdToken"); // Fetch the token from sessionStorage
    if (IdToken) {
      config.headers.Authorization = `Bearer ${IdToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);