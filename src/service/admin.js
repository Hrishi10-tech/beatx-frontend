import { apiClient } from "./api";

export const getUsers = async ({currentPage,itemsPerPage,userType,practice,createdDateRange,updatedDateRange,userId,monitoring}) => {
   let createdStartDate = null;
   let createdEndDate = null;
   let updatedEndDate=null;
   let updatedStartDate=null;
   
   if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    createdStartDate = createdDateRange[0] ? createdDateRange[0].toISOString().split('T')[0] : null;
    createdEndDate = createdDateRange[1] ? createdDateRange[1].toISOString().split('T')[0] : null;
  }

    
  if (Array.isArray(updatedDateRange) && updatedDateRange.length === 2) {
    updatedStartDate = updatedDateRange[0] ? updatedDateRange[0].toISOString().split('T')[0] : null;
    updatedEndDate = updatedDateRange[1] ? updatedDateRange[1].toISOString().split('T')[0] : null;
  }

      const response = await apiClient.get('/admin/user', { 
        params:{
          page:currentPage,
          limit:itemsPerPage,
          userType,
          practice,
          createdStartDate,
          createdEndDate,
          updatedEndDate,
          updatedStartDate,
          userId,
          monitoring
        }
       })
      return {
        resData:response.data.user,
        totalCount: response.data.total
      }
}

export const getPractice = async () => {
  const response = await apiClient.get('/admin/practice')
  return response.data
}

export const getPracticeLocation = async (practiceId) => {
  const response = await apiClient.get('/admin/practice/location',{
    params:{
      practiceId
    }
  })
  return response.data
}


export const addUsers = async (payload) => {
  const currentUserId = localStorage.getItem('id')
  const updatedPayload = {
    ...payload,
    createdBy: currentUserId, 
    updatedBy: currentUserId,
  }
  const response = await apiClient.post('/admin/user', updatedPayload);
  return response.data;
}

export const addPractice = async (payload) => {
  const currentUserId = localStorage.getItem('id');  

  const updatedPayload = {
    ...payload,
    createdBy: currentUserId, 
    updatedBy: currentUserId,  
  }

  const response = await apiClient.post('/admin/practice', updatedPayload);
  return response.data;
}

export const addMonitoringCenter = async (payload) => {
  const currentUserId = localStorage.getItem('id')
  const updatedPayload = {
    ...payload,
    createdBy: currentUserId, 
    updatedBy: currentUserId,  
  }
  const response = await apiClient.post('/admin/monitoring-center', updatedPayload);
  return response.data;
}

export const getMonitoringCenter = async () => {
  const response = await apiClient.get('/admin/monitoring-center')
  return response.data
}

export const getMonitoringCenterLocation = async (monitoringCenterId) => {
  const response = await apiClient.get('/admin/monitoring-center/location',{
    params:{
      monitoringCenterId
    }
  })
  return response.data
}

export const editUsers = async (payload) => {
  const currentUserId = localStorage.getItem('id');
  const userId = payload.id; // Assuming `id` is part of the payload

  // Ensure that payload contains an ID
  if (!userId) {
    throw new Error("User ID is required to edit user");
  }

  const updatedPayload = {
    firstname: payload.firstname,
    lastname: payload.lastname,
    phone: payload.phone,
    contactEmail: payload.contactEmail,
    updatedBy: currentUserId,
  };

  console.log('User ID:', userId);
  console.log('Updated Payload:', updatedPayload);

  try {
    const response = await apiClient.put(`/admin/user/${userId}`, updatedPayload);
    return response.data;
  } catch (error) {
    // Check if the error is an Axios error or a network error
    if (error.response) {
      // The request was made, and the server responded with an error
      console.error("API Error:", error.response.data);
      throw new Error(`Error: ${error.response.data.message || 'Failed to update user'}`);
    } else if (error.request) {
      // The request was made but no response was received
      console.error("Network Error:", error.request);
      throw new Error("Network error: Failed to reach the server");
    } else {
      // Something happened while setting up the request
      console.error("Unknown Error:", error.message);
      throw new Error(`Unexpected error: ${error.message}`);
    }
  }
};

export const deleteUsers = async (ids) => {
  const payload={
    userIds:ids
  }
  console.log(payload)
  const response = await apiClient.delete('/admin/users', {
    data: payload, // Correct way to send body for DELETE
  });
  return response.data
}