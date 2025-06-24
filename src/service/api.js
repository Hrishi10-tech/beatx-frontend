import axios from 'axios'
import qs from 'qs'

export const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/ibeat-api/v1`

// Create an Axios instance with default configuration
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),
  withCredentials: true, // This is crucial for cookies to be sent with requests
})
