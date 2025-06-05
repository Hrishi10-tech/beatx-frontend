import { apiClient } from './api'

export const getPatients = async ({
  currentPage,
  itemsPerPage,
  createdDateRange,
  updatedDateRange,
  searchName,
  deviceStatus,
  studyStatus,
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
  const response = await apiClient.get('/doctor/patientList', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
      listType: 'newPatients',
      createdStartDate,
      createdEndDate,
      deviceStatus,
      studyStatus,
      searchName,
    },
  })
  return {
    resData: response.data.newPatientData,
    totalCount: response.data.totalCount,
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

// unAssign device / terminate study
export const terminateStudy = async (patientId) => {
  try {
    const response = await apiClient.put(`/doctor/terminate/device-config/${patientId}`)
    return response
  } catch (error) {
    console.error('Error terminating study:', error)
  }
}

// get device type info
export const getDeviceTypeInfo = async () => {
  try {
    const response = await apiClient.get('/doctor/deviceModels')
    return response.data
  } catch (error) {
    console.error('Error fetching study assign info:', error)
  }
}

// get device model info
export const getDeviceModelInfo = async (deviceId) => {
  try {
    const response = await apiClient.get('doctor/devicesForPhysician', {
      params: { deviceTypeId: deviceId }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching device model info:', error)
  }
}
 
// Assign study / assign device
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

// get patient info
export const patientInfo = async (patientId) => {
  try {
    const response = await apiClient.get(`/doctor/patientData/${patientId}`)
    return response.data
  } catch (error) {
    console.error('Error fetching patient info:', error)
  }
}

export const getPracticeInfo = async () => {
  try {
    const resonse = await apiClient.get('/doctor/userData')
    return resonse.data
  } catch (error) {
    console.error('Error fetching practice info:', error)
  }
}

export const getPhysicianAssistantInfo = async () => {
  try {
    const response = await apiClient.get('/doctor/list/physicianAssistants')
    return response.data
  } catch (error) {
    console.error('Error fetching physician assistant info:', error)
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