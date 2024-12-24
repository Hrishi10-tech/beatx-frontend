import { apiClient } from "./api";

export const login = async (username,password) => {
      const response = await apiClient.post('/auth/login', { username, password });
      return response.data;
}

export const changePassword=async(data)=>{
      const response=await apiClient.put('/auth/reset-password',data)
      return response.data
}