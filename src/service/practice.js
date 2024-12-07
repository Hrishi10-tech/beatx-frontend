import { apiClient } from "./api";

export const getPatients = async ({currentPage,itemsPerPage,studyType,studyStatus,deviceType,deviceStatus,createdDateRange,updatedDateRange,searchName}) => {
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

      const response = await apiClient.get('/practice/patients', { 
        params:{
          page:currentPage,
          limit:itemsPerPage,
          studyType,
          studyStatus,
          deviceType,
          deviceStatus,
          ...(createdStartDate && { createdStartDate }),
          ...(createdEndDate && { createdEndDate }),
          ...(updatedEndDate && { updatedEndDate }),
          ...(updatedStartDate && { updatedStartDate }),
          searchName
        }
       })
      return {
        resData:response.data.patients,
        totalCount: response.data.total
      }
}


export const getDevices = async ({currentPage,itemsPerPage,studyStatus,deviceType,deviceStatus,createdDateRange,manufactureDateRange,serviceDueDateRange,searchName}) => {
    let createdStartDate = null
    let createdEndDate = null
    let manufactureDtStartDate=null
    let manufactureDtEndDate=null
    let serviceDueDtStartDate=null
    let serviceDueDtEndDate=null
    
    if (Array.isArray(createdDateRange) && createdDateRange.length === 2) {
     createdStartDate = createdDateRange[0] ? createdDateRange[0].toISOString().split('T')[0] : null;
     createdEndDate = createdDateRange[1] ? createdDateRange[1].toISOString().split('T')[0] : null;
   }
 
     
   if (Array.isArray(manufactureDateRange) && manufactureDateRange.length === 2) {
    manufactureDtStartDate = manufactureDateRange[0] ? manufactureDateRange[0].toISOString().split('T')[0] : null;
    manufactureDtEndDate = manufactureDateRange[1] ? manufactureDateRange[1].toISOString().split('T')[0] : null;
  }

  if (Array.isArray(serviceDueDateRange) && serviceDueDateRange.length === 2) {
    serviceDueDtStartDate = serviceDueDateRange[0] ? serviceDueDateRange[0].toISOString().split('T')[0] : null;
    serviceDueDtEndDate = serviceDueDateRange[1] ? serviceDueDateRange[1].toISOString().split('T')[0] : null;
  }

 
       const response = await apiClient.get('/practice/devices', { 
         params:{
           page:currentPage,
           limit:itemsPerPage,
           studyStatus,
           deviceType,
           deviceStatus,
           searchName,
           ...(createdStartDate && { createdStartDate }),
           ...(createdEndDate && { createdEndDate }),
           ...(manufactureDtStartDate && { manufactureDtStartDate }),
           ...(manufactureDtEndDate && { manufactureDtEndDate }),
           ...(serviceDueDtStartDate && { serviceDueDtStartDate }),
           ...(serviceDueDtEndDate && { serviceDueDtEndDate })
         }
        })
       return {
         resData:response.data.devices,
         totalCount: response.data.total
       }
 }