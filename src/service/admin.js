import { apiClient } from "./api";

export const getUsers = async ({currentPage,itemsPerPage,userType,practice,createdDateRange,updatedDateRange,userId,monitoring,searchName}) => {
   let createdStartDate = null;
   let createdEndDate = null;
   let updatedEndDate=null;
   let updatedStartDate=null;
   
// Handle Created Date Range
if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
  // Start Date: Only extract year, month, day
  createdStartDate = createdDateRange[0] 
    ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
    : null;

  // End Date: Only extract year, month, day
  createdEndDate = createdDateRange[1] 
    ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
    : null;
}

// Handle Created Date Range
if (Array.isArray(updatedDateRange) && updatedDateRange.length === 2) {
// Start Date: Only extract year, month, day
updatedStartDate = updatedDateRange[0] 
  ? `${updatedDateRange[0].getFullYear()}-${(updatedDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[0].getDate().toString().padStart(2, '0')}`
  : null;

// End Date: Only extract year, month, day
updatedEndDate = updatedDateRange[1] 
  ? `${updatedDateRange[1].getFullYear()}-${(updatedDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[1].getDate().toString().padStart(2, '0')}`
  : null;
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
          monitoring,
          searchName
        }
       })
      return {
        resData:response.data.user,
        totalCount: response.data.total
      }
}

// Dashboard
export const getUsersCount = async () => {
  const response = await apiClient.get('/admin/user')
  return response.data
}

export const getAllUsersCount = async () => {
  const response = await apiClient.get('/admin/usersCount')
  return response.data
}

export const getDeviceCount = async () => {
  const response = await apiClient.get('/admin/device/list')
  return response.data
}

export const getPracticeCount = async () => {
  const response = await apiClient.get('/admin/practice/list')
  return response.data.totalCount
}

export const getMonitoringCCount = async () => {
  const response = await apiClient.get('/admin/monitoring-center/list')
  return response.data.totalCount
}

export const getStudyCount = async (createdDateRange) => {

  let createdStartDate = null;
  let createdEndDate = null;

  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    // Start Date: Only extract year, month, day
    createdStartDate = createdDateRange[0] 
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null;
  
    // End Date: Only extract year, month, day
    createdEndDate = createdDateRange[1] 
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null;
  }
  const response = await apiClient.get('/technician/study/list', {
    params: {
      createdStartDate,
      createdEndDate,
    }
  })
  return response.data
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
  const currentUserId = sessionStorage.getItem('id')
  const updatedPayload = {
    ...payload,
    createdBy: currentUserId, 
    updatedBy: currentUserId,
  }
  const response = await apiClient.post('/admin/user', updatedPayload);
  return response.data;
}

export const addPractice = async (payload) => {
  const currentUserId = sessionStorage.getItem('id');  

  const updatedPayload = {
    ...payload,
    createdBy: currentUserId, 
    updatedBy: currentUserId,  
  }

  const response = await apiClient.post('/admin/practice', updatedPayload);
  return response.data;
}

export const addMonitoringCenter = async (payload) => {
  const currentUserId = sessionStorage.getItem('id')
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
  const currentUserId = sessionStorage.getItem('id');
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
    username:payload.username
  };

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
  const response = await apiClient.delete('/admin/users', {
    data: payload,
  })
  return response.data
}

export const getPracticeList = async ({currentPage,itemsPerPage,practiceLocationId,searchName,practice,createdDateRange,updatedDateRange}) => {
  let createdStartDate = null;
  let createdEndDate = null;
  let updatedEndDate=null;
  let updatedStartDate=null;
  
   // Handle Created Date Range
   if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    // Start Date: Only extract year, month, day
    createdStartDate = createdDateRange[0] 
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null;

    // End Date: Only extract year, month, day
    createdEndDate = createdDateRange[1] 
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null;
  }

 // Handle Created Date Range
 if (Array.isArray(updatedDateRange) && updatedDateRange.length === 2) {
  // Start Date: Only extract year, month, day
  updatedStartDate = updatedDateRange[0] 
    ? `${updatedDateRange[0].getFullYear()}-${(updatedDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[0].getDate().toString().padStart(2, '0')}`
    : null;

  // End Date: Only extract year, month, day
  updatedEndDate = updatedDateRange[1] 
    ? `${updatedDateRange[1].getFullYear()}-${(updatedDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[1].getDate().toString().padStart(2, '0')}`
    : null;
}

  const response = await apiClient.get('/admin/practice/list', { 
    params:{
      page:currentPage,
      limit:itemsPerPage,
      practiceLocationId,
      searchName,
      practiceId:practice,
      createdStartDate,
      createdEndDate,
      updatedEndDate,
      updatedStartDate
    }
   })
  return {
    resData:response.data.response,
    totalCount: response.data.totalCount
  }
}

export const editPracticeLocation = async (payload) => {
  const currentUserId = sessionStorage.getItem('id');
  const updatedPayload = {
    practiceId:payload.practiceId,
    practiceLocationId:payload.practiceLocationId,
    practiceName:payload.practiceName,
    practiceLocationName: payload.practiceLocationName,
    emailId: payload.emailId,
    primaryContactPhone: payload.primaryContactPhone,
    primaryContactName:payload.primaryContactName,
    address1: payload.address1,
    pincode: payload.pincode,
    country: payload.country,
    state: payload.state,
    city: payload.city,
    updatedBy: currentUserId
  }
  const response = await apiClient.put('/admin/practice-location/edit', updatedPayload);
  return response
}


export const getMonitoringCenterList = async ({currentPage,itemsPerPage,monitoringCenterLocationId,searchName,monitoringCenter,createdDateRange,updatedDateRange}) => {
  let createdStartDate = null;
  let createdEndDate = null;
  let updatedEndDate=null;
  let updatedStartDate=null;
  
   // Handle Created Date Range
   if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    // Start Date: Only extract year, month, day
    createdStartDate = createdDateRange[0] 
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null;

    // End Date: Only extract year, month, day
    createdEndDate = createdDateRange[1] 
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null;
  }

 // Handle Created Date Range
 if (Array.isArray(updatedDateRange) && updatedDateRange.length === 2) {
  // Start Date: Only extract year, month, day
  updatedStartDate = updatedDateRange[0] 
    ? `${updatedDateRange[0].getFullYear()}-${(updatedDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[0].getDate().toString().padStart(2, '0')}`
    : null;

  // End Date: Only extract year, month, day
  updatedEndDate = updatedDateRange[1] 
    ? `${updatedDateRange[1].getFullYear()}-${(updatedDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[1].getDate().toString().padStart(2, '0')}`
    : null;
}

  const response = await apiClient.get('/admin/monitoring-center/list', { 
    params:{
      page:currentPage,
      limit:itemsPerPage,
      monitoringCenterLocationId,
      searchName,
      monitoringCenterId:monitoringCenter,
      createdStartDate,
      createdEndDate,
      updatedEndDate,
      updatedStartDate
    }
   })
  return {
    resData:response.data.response,
    totalCount: response.data.totalCount
  }
}

export const editMonitoringCenterLocation = async (payload) => {
  const currentUserId = sessionStorage.getItem('id');
  const updatedPayload = {
    monitoringCenterId:payload.monitoringCenterId,
    monitoringCenterLocationId:payload.monitoringCenterLocationId,
    monitoringCenterName:payload.monitoringCenterName,
    monitoringCenterLocationName: payload.monitoringCenterLocationName,
    emailId: payload.emailId,
    primaryContactPhone: payload.primaryContactPhone,
    primaryContactName:payload.primaryContactName,
    address1: payload.address1,
    pincode: payload.pincode,
    country: payload.country,
    state: payload.state,
    city: payload.city,
    updatedBy: currentUserId
  }
  const response = await apiClient.put('/admin/monitoring-center-location/edit', updatedPayload);
  return response
}

export const getZipCodeDetails = async (zipCode,countryCode) => {
  const response = await apiClient.get(`/doctor/zip-code-details/${zipCode}/${countryCode}`)
  return response.data
}

export const getCountries = async () => {
  const response = await apiClient.get(`/doctor/countries`)
  return response.data
}
