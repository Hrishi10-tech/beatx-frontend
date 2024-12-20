import { apiClient } from './api'

export const getDevices = async ({ currentPage, itemsPerPage,deviceType,manufactureDateRange,studyStatus,deviceStatus,createdDateRange,servicedueDateRange,deviceId ,searchName}) => {
  let createdStartDate = null;
  let createdEndDate = null;
  let manufactureStartDate=null;
  let manufactureEndDate=null;
  let serviceDueStartDate=null
  let serviceDueEndDate=null;
  
  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
   createdStartDate = createdDateRange[0] ? createdDateRange[0].toISOString().split('T')[0] : null;
   createdEndDate = createdDateRange[1] ? createdDateRange[1].toISOString().split('T')[0] : null;
 }

   
 if (Array.isArray(manufactureDateRange) && manufactureDateRange.length === 2) {
  manufactureStartDate = manufactureDateRange[0] ? new Date(manufactureDateRange[0]).toISOString().split('T')[0] : null;
  manufactureEndDate = manufactureDateRange[1] ? new Date(manufactureDateRange[1]).toISOString().split('T')[0] : null;
}

 if (Array.isArray(servicedueDateRange) && servicedueDateRange.length === 2) {
  serviceDueStartDate = servicedueDateRange[0] ? new Date(servicedueDateRange[0] ).toISOString().split('T')[0]: null;
  serviceDueEndDate = servicedueDateRange[1] ? new Date(servicedueDateRange[1]).toISOString().split('T')[0] : null;
 }

  const response = await apiClient.get('/admin/device/list', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
      deviceType,
      createdStartDate,
      createdEndDate,
      manufactureStartDate,
      manufactureEndDate,
      serviceDueStartDate,
      serviceDueEndDate,
      status:deviceStatus,
      studyStatus,
      id:deviceId,
      searchName
    },
  })
  return {
    resData: response.data.devices,
    totalCount: response.data.total,
  }
}

export const createDevice = async (data) => {
  const responce = await apiClient.post('/admin/device', data)
  return responce.data
}

export const addDeviceName = async (name) => {
  const responce = await apiClient.post('/admin/deviceType/add', { name })
  return responce.data
}

export const getDeviceType = async () => {
  const responce = await apiClient.get('/admin/deviceType')
  return responce
}

export const assignDevice = async (payload) => {
    const {deviceIds,practiceLocationId,monitoringCenterLocationId}=payload
  const response = await apiClient.put(`/admin/devices/assign`,{
    deviceIds,
    practiceLocationId,
    monitoringCenterLocationId
  })
  return response
}

export const deleteDevices = async (ids) => {
  const payload={
    deviceIds:ids
  }
  const response = await apiClient.delete('/admin/device', {
    data: payload,
  })
  return response.data
}