import { apiClient } from "./api";

export const getUsers = async ({currentPage,itemsPerPage,userType,practice,createdDateRange,updatedDateRange}) => {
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
          updatedStartDate
        }
       })
      return {
        users:response.data.user,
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