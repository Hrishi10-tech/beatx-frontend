import { apiClient } from "./api";

export const getPatients = async ({currentPage,itemsPerPage,studyType,studyStatus,deviceType,deviceStatus,createdDateRange,updatedDateRange,searchName}) => {
   let createdStartDate = null;
   let createdEndDate = null;
   let updatedEndDate=null;
   let updatedStartDate=null;
   
// Handle Created Date Range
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

// Handle Created Date Range
if (Array.isArray(updatedDateRange) && updatedDateRange.length === 2) {
// Start Date: Only extract year, month, day
updatedStartDate = updatedDateRange[0] 
  ? `${updatedDateRange[0].getFullYear()}-${(updatedDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[0].getDate().toString().padStart(2, '0')}`
  : null;

// End Date: Only extract year, month, day
updatedEndDate = updatedDateRange[1] 
  ? `${updatedDateRange[1].getFullYear()}-${(updatedDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${updatedDateRange[1].getDate().toString().padStart(2, '0')}`
  : null;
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
    
   // Handle Created Date Range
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

// Handle Created Date Range
if (Array.isArray(manufactureDateRange) && manufactureDateRange.length === 2) {
// Start Date: Only extract year, month, day
manufactureDtStartDate = manufactureDateRange[0] 
  ? `${manufactureDateRange[0].getFullYear()}-${(manufactureDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${manufactureDateRange[0].getDate().toString().padStart(2, '0')}`
  : null;

// End Date: Only extract year, month, day
manufactureDtEndDate = manufactureDateRange[1] 
  ? `${manufactureDateRange[1].getFullYear()}-${(manufactureDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${manufactureDateRange[1].getDate().toString().padStart(2, '0')}`
  : null;
}

 // Handle Created Date Range
if (Array.isArray(serviceDueDateRange) && serviceDueDateRange.length === 2) {
  // Start Date: Only extract year, month, day
  serviceDueDtStartDate = serviceDueDateRange[0] 
    ? `${serviceDueDateRange[0].getFullYear()}-${(serviceDueDateRange[0].getMonth() + 1).toString().padStart(2, '0')}-${serviceDueDateRange[0].getDate().toString().padStart(2, '0')}`
    : null;
  
  // End Date: Only extract year, month, day
  serviceDueDtEndDate = serviceDueDateRange[1] 
    ? `${serviceDueDateRange[1].getFullYear()}-${(serviceDueDateRange[1].getMonth() + 1).toString().padStart(2, '0')}-${serviceDueDateRange[1].getDate().toString().padStart(2, '0')}`
    : null;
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