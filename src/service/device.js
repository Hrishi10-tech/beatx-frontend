import { apiClient } from './api'

export const getDevices = async ({
  currentPage,
  itemsPerPage,
  deviceType,
  manufactureDateRange,
  studyStatus,
  deviceStatus,
  createdDateRange,
  servicedueDateRange,
  deviceId,
  searchName,
  ids,
}) => {
  let createdStartDate = null
  let createdEndDate = null
  let manufactureStartDate = null
  let manufactureEndDate = null
  let serviceDueStartDate = null
  let serviceDueEndDate = null

  // Handle Created Date Range
  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    // Start Date: Only extract year, month, day
    createdStartDate = createdDateRange[0]
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    // End Date: Only extract year, month, day
    createdEndDate = createdDateRange[1]
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }

  // Handle Created Date Range
  if (Array.isArray(manufactureDateRange) && manufactureDateRange.length === 2) {
    // Start Date: Only extract year, month, day
    manufactureStartDate = manufactureDateRange[0]
      ? `${manufactureDateRange[0].getFullYear()}-${(manufactureDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${manufactureDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    // End Date: Only extract year, month, day
    manufactureEndDate = manufactureDateRange[1]
      ? `${manufactureDateRange[1].getFullYear()}-${(manufactureDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${manufactureDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }

  // Handle Created Date Range
  if (Array.isArray(servicedueDateRange) && servicedueDateRange.length === 2) {
    // Start Date: Only extract year, month, day
    serviceDueStartDate = servicedueDateRange[0]
      ? `${servicedueDateRange[0].getFullYear()}-${(servicedueDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${servicedueDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    // End Date: Only extract year, month, day
    serviceDueEndDate = servicedueDateRange[1]
      ? `${servicedueDateRange[1].getFullYear()}-${(servicedueDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${servicedueDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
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
      status: deviceStatus,
      studyStatus,
      id: deviceId,
      searchName,
      ids,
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
  const { deviceIds, practiceLocationId, monitoringCenterLocationId } = payload
  const response = await apiClient.put(`/admin/devices/assign`, {
    deviceIds,
    practiceLocationId,
    monitoringCenterLocationId,
  })
  return response
}

export const deleteDevices = async (ids) => {
  const payload = {
    deviceIds: ids,
  }
  const response = await apiClient.delete('/admin/device', {
    data: payload,
  })
  return response.data
}
