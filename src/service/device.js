import { apiClient } from './api'

export const getDevices = async ({ currentPage, itemsPerPage }) => {
  const response = await apiClient.post('/admin/deviceList', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
    },
  })
  console.log(response.data)
  return {
    resData: response.data,
    totalCount: response.data.length,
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
  debugger;
    const {id,practiceLocationId,monitoringCenterLocationId}=payload
    console.log(practiceLocationId,monitoringCenterLocationId,'assigning device');
  const responce = await apiClient.put('/admin/device/assign',{
    id,
    practiceLocationId,
    monitoringCenterLocationId
  })
  console.log(responce);
  return responce
}
