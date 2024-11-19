import React, { useState } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput,CFormCheck ,CTooltip} from '@coreui/react-pro'
import CustomTable from 'src/views/smart-table/CustomTable.js'
import { getUsers,deleteUsers } from 'src/service/admin.js'
import userColumns from './_tableColums'
import { cilSearch, cilFilter, cilTrash, cilPlus,cilInfo,cilPencil } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddUserModal from 'src/components/models/User.js'
import UserFilterModal from 'src/components/models/UserFilter.js'
import EditUserModal from '../../../components/models/EditUser'
import useToast from 'src/utils/toast.js';
import { searchConfig } from '../../../utils/TableFilter'

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [UserFiltermodalVisible, setUserFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const [refresh, setRefresh] = useState(Date.now());
  const [selectedRows, setSelectedRows] = useState(new Set());
  const {showToast, renderToasts } = useToast();
  const[UserIdToEdit,setUserIdToEdit]=useState(null)
  const[ShowEditModal,setShowEditModal]=useState(false)
  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };
  const [filters, setFilters] = useState({}); // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}); // Temporary filters for the modal

// import keys for fltering
  const keys=searchConfig?.SuperAdmin;
 

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    setFilters(tempFilters); // Apply filters to table
    setUserFilterModalVisible(false); // Close modal
  }

  // Handle when a new user is created
  const handleUserCreated = () => {
    setRefresh(Date.now()); // Updating refresh with a unique timestamp
    // setUserModalVisible(false); // Close the modal after user is created
};

 // Handle when a new user is created
 const handleUserUpdated = () => {
  setRefresh(Date.now()); // Updating refresh with a unique timestamp
  // setUserModalVisible(false); // Close the modal after user is created
};

const toggleRowSelection = (itemId) => {
  setSelectedRows((prevSelected) => {
      const newSelected = new Set(prevSelected);
      if (newSelected.has(itemId)) {
          newSelected.delete(itemId);
      } else {
          newSelected.add(itemId);
      }
      return newSelected;
  });
};
const handleEditUser = (userId) => {
  console.log(userId)
  setUserIdToEdit(userId)  // Store userId to edit
  setShowEditModal(true)   // Show the modal
}

const scopedColumns={
  select: (item) => (
      <td>
          <CFormCheck
              checked={selectedRows.has(item.id)}
              onChange={() => toggleRowSelection(item.id)}
              onClick={(e) => e.stopPropagation()}
          />
      </td>
  ),
  role: (item) => (
      <td style={{ fontWeight: 'bold' }}>{item.role}</td>
  ),
  info: (item) => {
    // Dynamically build tooltip content with line breaks based on available fields
    const tooltipContent = [
        item.practice && `Practice: ${item.practice}`,
        item.practiceLocation && `Practice Location: ${item.practiceLocation}`,
        item.monitoringCenter && `Monitoring Center: ${item.monitoringCenter}`,
        item.monitoringCenterLocation && `Monitoring Center Location: ${item.monitoringCenterLocation}`,
    ].filter(Boolean).join('<br />'); // Use <br /> tags for line breaks

    return (
        <td>
            {tooltipContent ? (
                <CTooltip content={<span dangerouslySetInnerHTML={{ __html: tooltipContent }} />} >
                    <CIcon icon={cilInfo} size="lg" />
                </CTooltip>
            ) : (
                <CIcon icon={cilInfo} size="lg" />
            )}
        </td>
    );
},
action: (item) => {
  return (
      <td>
              <CIcon 
                icon={cilPencil}
                size="lg"
                onClick={() => handleEditUser(item.id)}  // Pass only the userId
                style={{ cursor: 'pointer' }}
               />
      </td>
  );
},
}
const handleDelete = async () => {
  if (selectedRows.size === 0) {
    showToast('No rows selected for deletion.');
    return;
  }

  // Convert Set of selected IDs to an array
  const idsToDelete = Array.from(selectedRows);
  console.log(idsToDelete)

  try {
    await deleteUsers(idsToDelete); // Call API to delete
    showToast('Selected users deleted successfully.');
    setRefresh(Date.now()); // Refresh the table
    setSelectedRows(new Set()); // Clear selected rows
  } catch (error) {
    console.error('Error deleting users:', error);
    showToast('Failed to delete selected users.');
  }
};


  return (
    <CCard className="rounded-content-card">
      <CCardBody>
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Title */}
          <h2>User Roles</h2>

          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>
            <CButton color="light"  className="d-flex align-items-center gap-1" onClick={handleDelete}>
              <CIcon icon={cilTrash} /> Delete
            </CButton>
            <CButton color="light" className="d-flex align-items-center gap-1" onClick={() => setUserFilterModalVisible(true)}>
              <CIcon icon={cilFilter} /> Filters
            </CButton>
            <CButton color="primary" className="d-flex align-items-center gap-1" onClick={() => setUserModalVisible(true)} >
        <CIcon icon={cilPlus} /> Create
      </CButton>
      {renderToasts()}
          </div>
        </div>

        {/* Table */}
        <CustomTable apiFunction={getUsers} columns={userColumns} searchQuery={searchQuery} apiQueryParams={filters} refresh={refresh} scopedColumns={scopedColumns}  keys={keys} />

        
      {/* Modal Component */}
      <AddUserModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)}   onUserCreated={handleUserCreated}/>
       {/* Filter Modal */}
       <UserFilterModal
        isVisible={UserFiltermodalVisible}
        onClose={() => setUserFilterModalVisible(false)}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={applyFilters}
      />  
      <EditUserModal
        isVisible={ShowEditModal}
        onClose={() => setShowEditModal(false)} // Function to close modal
        userId={UserIdToEdit}                  // Pass the userId to the modal
        onUserUpdated={handleUserUpdated}      // Optional: handle user update if needed
      />

      </CCardBody>
    </CCard>
  )
}

export default Dashboard
