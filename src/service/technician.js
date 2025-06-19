import { apiClient } from './api'
import axios from 'axios';

export const getMCTPatients = async ({
  currentPage,
  itemsPerPage,
  deviceType,
  practice,
  monitoringStatus,
  reportStatus,
  createdDateRange,
  searchName,
}) => {
  let createdStartDate = null
  let createdEndDate = null
  let studyType = 'MCT'

  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    createdStartDate = createdDateRange[0]
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    createdEndDate = createdDateRange[1]
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }

  const response = await apiClient.get('/technician/patientStudyList', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
      monitoringStatus,
      deviceType,
      practice,
      reportStatus,
      createdStartDate,
      createdEndDate,
      studyType,
      searchName,
    },
  })
  return {
    resData: response.data.patient,
    totalCount: response.data.total,
  }
}

export const getMCTPatientsByid = async (patientId) => {
  const response = await apiClient.get(`/technician/mctPatientMDNotification/${patientId}`)
  return response
}

export const getHolterPatients = async ({
  currentPage,
  itemsPerPage,
  device,
  practice,
  monitoringStatus,
  reportStatus,
  createdDateRange,
  searchName,
}) => {
  let createdStartDate = null
  let createdEndDate = null
  let studyType = 'HOLTER'

  if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
    createdStartDate = createdDateRange[0]
      ? `${createdDateRange[0].getFullYear()}-${(createdDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[0].getDate().toString().padStart(2, '0')}`
      : null

    createdEndDate = createdDateRange[1]
      ? `${createdDateRange[1].getFullYear()}-${(createdDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${createdDateRange[1].getDate().toString().padStart(2, '0')}`
      : null
  }
  const response = await apiClient.get('/technician/patientStudyList', {
    params: {
      page: currentPage,
      limit: itemsPerPage,
      device,
      practice,
      monitoringStatus,
      reportStatus,
      createdStartDate,
      createdEndDate,
      studyType,
      searchName,
    },
  })
  return {
    resData: response.data.patient,
    totalCount: response.data.total,
  }
}

export const getECGList = async ({ patientId, studyType, studyId, denoisedFile = false }) => {
  const response = await apiClient.post(`/technician/ECGList/${patientId}`, {
    studyType: studyType,
    studyId: studyId,
    signedUrl: false,
    denoisedFile,
  })
  return response
}

export const getECGFile = async ({ index, patientId, physicianId }) => {
  const response = await apiClient.post(`/technician/ECGFile/${patientId}/${physicianId}`, {
    fileName: index,
  })

  return response
}

export const postMDN = async ({ mdnData }) => {
  const resonse = await apiClient.post('/technician/mdNotificationCritical', mdnData)
  return resonse
}

export const uploadReport = async ({ reportData }) => {
  if (!reportData) {
    console.error('No report data provided.')
    return
  }
  const response = await apiClient.post(`/technician/report`, reportData)
  return response
}

export const downloadEcgData = async ({ reportData }) => {
  const { patientId, studyId } = reportData
  if (!reportData) {
    console.error('No report data provided.')
    return
  }
  const response = await apiClient.post(`/technician/mctProcessed/ECGFile/${patientId}/${studyId}`)
  return response
}
export const getStudyId = async (patientId, date) => {
  try {
    const response = await apiClient.get('/technician/getStudy', {
      params: {
        patientId: patientId,
        startDt1: date,
      },
    })
    return response
  } catch (error) {
    console.log('error', error)
    return error
  }
}

export const calculateBpm = async ({ ecgData }) => {
  try {
    const response = await axios.post('https://pqrst-dot-einthoven-tb.el.r.appspot.com/api/process-ecg', {
      ecg_values: ecgData,
      sampling_rate: 250,
    }, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return response;
  } catch (error) {
    console.error('Error in calculateBpm:', error);
    return error;
  }
};

export const getPatientFilterDatas = async () => {
  try {
    const response = await apiClient.get('/technician/getPatientFilterDatas')
    return response
  } catch (error) {
    console.log('error', error)
    return error
  }
}
