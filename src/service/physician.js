import { apiClient } from './api'

export const getPatients = async ({
  currentPage,
  itemsPerPage,
  createdDateRange,
  searchName,
  deviceStatus,
  studyStatus,
}) => {
  let createdStartDate = null
  let createdEndDate = null

  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    createdStartDate = createdDateRange[0]
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    createdEndDate = createdDateRange[1]
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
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

export const ListType = {
  ONGOING: 'ongoing',
  COMPLETED: 'completedWebApp',
}

export const getPatientMonitoring = async ({
  currentPage,
  itemsPerPage,
  startDateRange,
  monitoringStatus,
  deviceType,
  duration,
  durationType,
  deviceStatus,
  studyStatus,
  searchName,
}) => {
  let startDate = null
  let createdEndDate = null

  if (Array.isArray(startDateRange) && startDateRange.length === 2) {
    startDate = startDateRange[0]
      ? `${startDateRange[0].getFullYear()}-${(startDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${startDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    createdEndDate = startDateRange[1]
      ? `${startDateRange[1].getFullYear()}-${(startDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${startDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }
  const listType = monitoringStatus === 'completed' ? ListType.COMPLETED : ListType.ONGOING
  const response = await apiClient.get('/doctor/patientList', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
      listType,
      createdStartDate: startDate,
      createdEndDate,
      monitoringStatus,
      deviceType,
      duration,
      durationType,
      deviceStatus,
      studyStatus,
      searchName,
    },
  })
  return {
    resData: response.data.patientData,
    totalCount: response.data.totalCount,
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
      studyType:data.studyType,
      parameters:{
        duration: data?.duration,
        durationType: data?.durationType,
        orientation: data?.orientation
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

export const downloadReport = async({ reportData }) => {
  try {
    const { patientId, studyId, reportId } = reportData
    if (!reportData) {
      console.error('No report data provided.')
      return
    }
    const response = await apiClient.get(`/doctor/reportFile/${patientId}/${studyId}/${reportId}`)
    return response
  } catch (error) {
    console.error('Error downloading report:', error)
  }
}

