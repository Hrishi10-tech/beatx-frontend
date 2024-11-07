import { apiClient } from "./api";

// Utility function to convert snake case to Pascal case
const toPascalCase = (str) => {
    return str
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export const getUsers = async (page,limit) => {
      const response = await apiClient.get('/admin/user', { 
        // params:{page,limit}
       });
      return response.data.map(user => ({
        id:user.id,
        role:toPascalCase(user.userType) ,
        firstname: user.firstname,
        middlename: user.middlename,
        lastname:user.lastname,
        username:user.username,
        contactEmail:user.contactEmail,
        phone:user.phone,
        createdAt:user.createdAt,
        updatedAt:user.updatedAt
      }))
}