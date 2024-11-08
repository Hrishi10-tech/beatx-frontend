import { apiClient } from "./api";

// Utility function to convert snake case to Pascal case
const toPascalCase = (str) => {
    return str
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export const getUsers = async ({currentPage,itemsPerPage,userType,practice,createdDateRange,updatedDateRange}) => {
   // Check if createdDateRange is a valid array with two elements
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

      const response = await apiClient.get('/admin/user', { 
        params:{
          page:currentPage,
          limit:itemsPerPage,
          userType,
          practice,
          createdStartDate,
          createdEndDate,
          updatedEndDate,
          updatedStartDate
        }
       })
       console.log(response)
      return {
        users:response.data.user,
        totalCount: response.data.total
      }
}

export const getPractice = async () => {
  const response = await apiClient.get('/admin/practice')
  return {
    practice: response.data.map((item) => item.name)
  }
}