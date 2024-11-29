import { apiClient } from "./api"

export const getMCTPatients = async ({currentPage,itemsPerPage,device,practice,monitoringStatus,reportStatus}) => {
    const response = await apiClient.get('/technician/patientMCT', { 
        params:{
          page:currentPage,
          limit:itemsPerPage,
          device,
          practice,
          monitoringStatus,
          reportStatus,
        }
       })
       console.log('mct patient response', response.data.patient)
       console.log('count response', response.data.total)
      return {
        patients:response.data.patient,
        totalCount: response.data.total
      }
}

export const getHolterPatients = async ({currentPage,itemsPerPage,device,practice,monitoringStatus,reportStatus}) => {
    const response = await apiClient.get('/technician/patientHolter', { 
        params:{
          page:currentPage,
          limit:itemsPerPage,
          device,
          practice,
          monitoringStatus,
          reportStatus,
        }
       })
       console.log('holter patient response', response.data.patient)
       console.log('count response', response.data.total)
      return {
        patients:response.data.patient,
        totalCount: response.data.total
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
export const getECGList = async({patientId, physicianId, filter, studyType}) => {
  patientId = 5
  physicianId = 3
  const response = await apiClient.post(
    `/technician/ECGList/${patientId}/${physicianId}`,
    {
        filter: "2023-12-27",
        studyType: studyType,
    }
  );
  return response
}

export const getECGFile = async({ecgPath, patientId, physicianId}) => {
  patientId = 5
  physicianId = 3
  const response = await apiClient.post(
    `/technician/ECGFile/${patientId}/${physicianId}`,
    {
      fileName: ecgPath
    }
  );
  return response
}

export const postMDN = async({mdnData}) => {
  console.log('mdn data', mdnData)
  const resonse = await apiClient.post(
    '/technician/MDNotificationCritical',
    mdnData
  );
  return resonse
}