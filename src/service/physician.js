import { apiClient } from './api'

export const getPatients = async ({
  currentPage,
  itemsPerPage,
  createdDateRange,
  updatedDateRange,
  searchName,
}) => {
  let createdStartDate = null
  let createdEndDate = null
  let updatedEndDate = null
  let updatedStartDate = null

  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    createdStartDate = createdDateRange[0]
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    createdEndDate = createdDateRange[1]
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }

  if (Array.isArray(updatedDateRange) && updatedDateRange.length === 2) {
    updatedStartDate = updatedDateRange[0]
      ? `${updatedDateRange[0].getFullYear()}-${(updatedDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    updatedEndDate = updatedDateRange[1]
      ? `${updatedDateRange[1].getFullYear()}-${(updatedDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }
  const response = await apiClient.get('/physician/patientList', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
      createdStartDate,
      createdEndDate,
      updatedStartDate,
      updatedEndDate,
      searchName,
    },
  })
  return {
    resData: response.data.patient,
    totalCount: response.data.total,
  }
}

export const getPatientMonitoring = async ({
  currentPage,
  itemsPerPage,
  createdDateRange,
  updatedDateRange,
  monitoringStatus,
  searchName,
}) => {
  let createdStartDate = null
  let createdEndDate = null
  let updatedEndDate = null
  let updatedStartDate = null

  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    createdStartDate = createdDateRange[0]
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    createdEndDate = createdDateRange[1]
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }

  if (Array.isArray(updatedDateRange) && updatedDateRange.length === 2) {
    updatedStartDate = updatedDateRange[0]
      ? `${updatedDateRange[0].getFullYear()}-${(updatedDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    updatedEndDate = updatedDateRange[1]
      ? `${updatedDateRange[1].getFullYear()}-${(updatedDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }
  const response = await apiClient.get('/physician/patientMonitoringList', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
      createdStartDate,
      createdEndDate,
      updatedStartDate,
      updatedEndDate,
      monitoringStatus,
      searchName,
    },
  })
  return {
    resData: response.data.patient,
    totalCount: response.data.total,
  }
}

export const terminateStudy = async (patientId) => {
  try {
    const response = await apiClient.put(`/doctor/terminate/device-config/${patientId}`)
    return response
  } catch (error) {
    console.error('Error terminating study:', error)
  }
}

export const getStudyAssignInfo = async () => {
  try {
    const response = await apiClient.get('/physician/studyAssignInfo')
    return response.data
  } catch (error) {
    console.error('Error fetching study assign info:', error)
  }
}

export const assignStudy = async (data) => {
  try {
    const patientId = data.patientId
    const response = await apiClient.post(`/doctor/device/config/${patientId}`, {
      deviceTypeId:data.deviceTypeId,
      avlDevice:data.deviceName,
      studyType:"MCT",
      parameters:{
        duration: data.duration,
        durationType: "days",
        orientation: data.orientation
      }
    })
    return response
  } catch (error) {
    console.error('Error assigning study:', error)
  }
}

export const patientInfo = async (patientId) => {
  try {
    const response = await apiClient.get(`/physician/patientInfo/${patientId}`)
    return response.data
  } catch (error) {
    console.error('Error fetching patient info:', error)
  }
}

export const getPracticeInfo = async () => {
  try {
    const resonse = await apiClient.get('/physician/practiceInfo')
    return resonse.data
  } catch (error) {
    console.error('Error fetching practice info:', error)
  }
}

export const createNewPatient = async (data) => {
  try {
    const response = await apiClient.post('/doctor/createNewPatient', data)
    return response
  } catch (error) {
    console.log('Error creating new patient:', error)
  }
}