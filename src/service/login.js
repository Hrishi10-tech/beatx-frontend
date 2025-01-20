import { apiClient } from "./api";

export const login = async (username,password) => {
      const response = await apiClient.post('/auth/login', { username, password });
      return response.data;
}

export const changePassword=async(data)=>{
//          // Store data in sessionStorage
    const IdToken=  sessionStorage.getItem('IdToken');
    console.log(IdToken)
      const response=await apiClient.put('/auth/reset-password',data)
      return response.data
}

export const sendOtp=async(data)=>{
      const response=await apiClient.post('/auth/send-otp',data)
      return response.data
}

export const verifyOtp=async(data)=>{
      const response=await apiClient.post('/auth/verify-otp',data)
      return response.data
}