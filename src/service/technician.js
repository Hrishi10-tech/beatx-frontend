import { apiClient } from './api'

export const getMCTPatients = async ({
  currentPage,
  itemsPerPage,
  deviceType,
  practice,
  monitoringStatus,
  reportStatus,
  createdDateRange,
  searchQuery,
}) => {

  let createdStartDate = null;
  let createdEndDate = null;
  let studyType = 'MCT'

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
      searchQuery,
    },
  })
  console.log('mct patient response', response)
  return {
    resData: response.data.patient,
    totalCount: response.data.total,
  }
}

export const getMCTPatientsByid = async (patientId) => {
  const response = await apiClient.get(`/technician/MCTpatientMDNotification/${patientId}`)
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
  searchQuery,
}) => {

  let createdStartDate = null;
  let createdEndDate = null;
  let studyType = 'HOLTER'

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
      searchQuery,
    },
  })
  console.log('holter patient response', response.data.patient)
  return {
    resData: response.data.patient,
    totalCount: response.data.total,
  }
}

// export const getECGList = async({patientId, physicianId, filter, studyType}) => {
//   const response = await apiClient.post(
//     `/technician/ECGList/${patientId}/${physicianId}`,
//     {
//         // filter: "2024-10-10",
//         filter: "2023-12-27",
//         // filter: filter,
//         studyType: studyType,
//     }
//   );
//   return response
// }

// export const getECGFile = async({ecgPath, patientId, physicianId}) => {
//   const response = await apiClient.post(
//     `/technician/ECGFile/${patientId}/${physicianId}`,
//     {
//       fileName: ecgPath
//     }
//   );
//   return response
// }

// for static data
export const getECGList = async ({ patientId, physicianId, filter, studyType, studyId }) => {
  // patientId =1
  // physicianId = 7
  const response = await apiClient.post(`/technician/ECGList/${patientId}/${physicianId}`, {
    // filter: '2024-12-23',
    // studyType: studyType,
    // studyId: 1,
    filter: filter,
    studyType: studyType,
    studyId: studyId,
  })
  return response
}

export const getECGFile = async ({ index, patientId, physicianId }) => {

  // patientId = 1
  // physicianId = 4
  const response = await apiClient.post(`/technician/ECGFile/${patientId}/${physicianId}`, {
    fileName: index,
  })

  return response
}

export const postMDN = async ({ mdnData }) => {
  const resonse = await apiClient.post('/technician/MDNotificationCritical', mdnData)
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
  const response = await apiClient.post(`/technician/MCT-Processed/ECGFile/${patientId}/${studyId}`)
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
    const response = await apiClient.post('https://processor.corewhitemarketing.com/pqrst', {
      ecg_data: ecgData,
      sampling_rate: 250,
    })
    return response
  } catch (error) {
    console.log('error', error)
    return error
  }
}

export const getPatientFilterDatas = async () => {
  try {
    const response = await apiClient.get('/technician/getPatientFilterDatas')
    return response
  } catch (error) {
    console.log('error', error)
    return error
  }
}