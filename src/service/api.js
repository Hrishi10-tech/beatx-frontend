import axios from "axios";
import qs from "qs"; // Import qs library

export const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/ibeat-api/v1`;


// Create an Axios instance with a default base URL and headers
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "content-type": "application/json",
    ...(typeof window !== "undefined" && sessionStorage.getItem("IdToken") && {
        Authorization: `Bearer ${sessionStorage.getItem("IdToken")}`,
      }),
  },
  paramsSerializer: params => qs.stringify(params, { arrayFormat: "repeat" }), // Use 'repeat' format
})