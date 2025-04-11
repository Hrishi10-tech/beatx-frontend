import React, { useState,useRef,useEffect } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput,CFormCheck ,CPopover,CTooltip} from '@coreui/react-pro'
import CustomTable from 'src/views/smart-table/CustomTable.js'
import { getUsers,deleteUsers } from 'src/service/admin.js'
import userColumns from './_tableColums'
import { cilSearch, cilFilter, cilTrash, cilPlus,cilInfo,cilPencil } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddUserModal from 'src/components/models/User.js'
import UserFilterModal from 'src/components/models/UserFilter.js'
import EditUserModal from '../../../components/models/EditUser'
import DeleteModal from '../../../components/models/Delete'
import useToast from 'src/utils/toast.js';
import { searchConfig } from '../../../utils/tableFilter'
import _ from 'lodash';
import moment from 'moment';
import { Info} from 'lucide-react'
import { Tooltip } from 'react-tooltip'
import useIsDesktop from '../../../utils/useIsDesktop'
const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [UserFiltermodalVisible, setUserFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const [refresh, setRefresh] = useState(Date.now());
  const [selectedRows, setSelectedRows] = useState(new Set());
  const {showToast, renderToasts } = useToast();
  const[UserIdToEdit,setUserIdToEdit]=useState(null)
  const[ShowEditModal,setShowEditModal]=useState(false)
  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const [filtersApplied, setFiltersApplied] = useState(false);
  const isDesktop = useIsDesktop()
  const handleSelectionChange = (newSelectedIds) => {
    setSelectedRows(newSelectedIds)
  };
  const handleSearch = (event) => {
    const value = event.target.value
    setSearchQuery(value)

    // Dynamically update filters with searchName
    setFilters((prevFilters) => ({
      ...prevFilters,
      searchName: value.trim(), // Add the searchName field
    }));

    setRefresh(Date.now()); // Trigger table refresh if needed
  };
  const [filters, setFilters] = useState({}); // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}); // Temporary filters for the modal

// import keys for fltering
  const keys=searchConfig?.SuperAdmin;
 
  const getValidFilters = (filters) => {
    const filterKeys = [
      { key: 'userType', flag: 'isUserTypeChecked' },
      { key: 'practice', flag: 'isPracticeChecked' },
      { key: 'monitoring', flag: 'isMonitoringChecked' },
      { key: 'createdDateRange', flag: 'isCreatedDateChecked' },
      { key: 'updatedDateRange', flag: 'isupdatedDateChecked' },
    ];
  
    return filterKeys.reduce((appliedFilters, { key, flag }) => {
      if (filters[flag] && filters[key]) {
        appliedFilters[key] = filters[key];
        appliedFilters[flag] = filters[flag];
      }
      return appliedFilters;
    }, {});
  };
  
  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    const appliedFilters = getValidFilters(tempFilters);
    setFilters(appliedFilters); // Apply filters to table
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
}

const toggleRowSelection = (itemId) => {
  setSelectedRows((prevSelected) => {
      const newSelected = new Set(prevSelected);
      if (newSelected.has(itemId)) {
          newSelected.delete(itemId);
      } else {
          newSelected.add(itemId);
      }
      return newSelected;
  })
}
const handleEditUser = (userId) => {
  setUserIdToEdit(userId)  // Store userId to edit
  setShowEditModal(true)   // Show the modal
}
const [activeTooltipId, setActiveTooltipId] = useState(null);

useEffect(() => {
  const filteredKeys = ['userType', 'practice', 'monitoring','createdDateRange','updatedDateRange'];
  const hasFiltersApplied = filteredKeys.some(key => filters[key]); 
  setFiltersApplied(hasFiltersApplied);
}, [filters]);
const scopedColumns = {
  // select: (item) => (
  //   <td className='sticky-column'>
  //  <input
  //   type="checkbox"
  //   checked={selectedRows.has(item.id)}
  //   onChange={() => {
  //     toggleRowSelection(item.id);
  //   }}
  // />
  //   </td>
  // ),
  role: (item) => (
    <td style={{fontWeight: 'bold' }} className='sticky-column'>
      {item.role && item.role.trim() !== '-' 
        ? _.startCase(item.role.toLowerCase()) 
        : '-'}
    </td>
  ),
  firstname: (item) => (
    <td className='sticky-column' >
      {item.firstname && item.firstname.trim() !== '-' 
        ? _.startCase(item.firstname.toLowerCase()) 
        : '-'}
    </td>
  ),
  lastname: (item) => (
    <td className='sticky-column'>
      {item.lastname && item.lastname.trim() !== '-' 
        ? _.startCase(item.lastname.toLowerCase()) 
        : '-'}
    </td>
  ),
  username: (item) => (
    <td className='sticky-column'>
      {item.username}
    </td>
  ),
  info: (item) => {
    const tooltipContent = [
      item.practice && `<strong>Practice:</strong> ${item.practice}`,
      item.practiceLocation && `<strong>Practice Location:</strong> ${item.practiceLocation}`,
      item.monitoringCenter && `<strong>Monitoring Center:</strong> ${item.monitoringCenter}`,
      item.monitoringCenterLocation && `<strong>Monitoring Center Location:</strong> ${item.monitoringCenterLocation}`,
    ]
      .filter(Boolean)
      .join('<br />');
  
    return (
      <td style={{ minWidth: "100px" }}>
          {tooltipContent ? (
            <>
              <Info
                size={20}
                strokeWidth={1.5}
                data-tooltip-id={`tooltip-${item.id}`}
                data-tooltip-html={tooltipContent}
                style={{ cursor: "pointer" }}
              />
              <Tooltip
                id={`tooltip-${item.id}`}
                place="left"
                delayShow={500}
                delayHide={300}
                style={{
                  backgroundColor: "white",
                  color: "black",
                  padding: "10px",
                  borderRadius: "6px",
                  opacity: 1,
                  zIndex: 9999,
                  position: "fixed", // Ensures it fully covers the background
                }}
              />
            </>
          ) : (
            <Info 
              size={20} 
              strokeWidth={1.5} 
              style={{ color: 'gray' }} 
              aria-disabled={true}
            />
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
          onClick={() => handleEditUser(item.id)}
          style={{ cursor: 'pointer' }}
        />
      </td>
    );
  },
  createdAt: (item) => {
    const formattedDate = moment(item.createdAt).format('DD/MM/YYYY HH:mm:ss');
    return <td>{formattedDate}</td>;
  },
  updatedAt: (item) => {
    const formattedDate = moment(item.updatedAt).format('DD/MM/YYYY HH:mm:ss');
    return <td>{formattedDate}</td>;
  },
  phone: (item) => {
    const phoneNumber = item.phone && item.phone.trim() !== '-' ? item.phone.trim() : '-';
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;

    return (
      <td>
        {formattedPhone}
      </td>
    );
  }
};

const handleDelete = () => {
  if (selectedRows.size === 0) {
    showToast('No rows selected for deletion.','danger');
    return;
  }
  setDeleteModalVisible(true); // Open the modal
};

const confirmDelete = async () => {

  // Convert Set of selected IDs to an array
  const idsToDelete = Array.from(selectedRows);

  try {
    await deleteUsers(idsToDelete); // Call API to delete
    showToast('Selected users deleted successfully.','success');
    setRefresh(Date.now()); // Refresh the table
    setSelectedRows(new Set()); // Clear selected rows
  } catch (error) {
    console.error('Error deleting users:', error);
    showToast('Failed to delete selected users.','danger');
  } finally {
    setDeleteModalVisible(false); // Close the modal
  }
}
const cancelDelete = () => {
  setDeleteModalVisible(false); // Close the modal
}

  return (
    <CCard className="rounded-content-card" style={{ height: '90vh', overflow: 'hidden' }}>
      <CCardBody className="d-flex flex-column" style={{ height: '90%', overflow: 'hidden' }}>
      <div className="mb-3">
  {/* Desktop View */}
  <div className="d-none d-md-flex justify-content-between align-items-center">
    <h4 className="mb-0">User Roles</h4>

    <div className="d-flex gap-2 align-items-center">
      <CInputGroup style={{ maxWidth: '250px' }}>
        <CInputGroupText>
          <CIcon icon={cilSearch} />
        </CInputGroupText>
        <CFormInput placeholder="Search Name" value={searchQuery} onChange={handleSearch} />
      </CInputGroup>

      <CButton color="light" className="d-flex align-items-center gap-1" onClick={handleDelete}>
        <CIcon icon={cilTrash} /> Delete
      </CButton>

      <CButton
        color="light"
        className="d-flex align-items-center gap-1 position-relative"
        onClick={() => {
          const appliedFilters = getValidFilters(filters);
          setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
          setUserFilterModalVisible(true);
        }}
      >
        <CIcon icon={cilFilter} />
        {filtersApplied === true && (
          <span className="position-absolute top-0 end-0 filter-dot" />
        )}
        Filters
      </CButton>

      <CButton
        color="primary"
        className="d-flex align-items-center gap-1 text-white"
        onClick={() => setUserModalVisible(true)}
      >
        <CIcon icon={cilPlus} /> Create
      </CButton>

      {renderToasts}
    </div>
  </div>

  {/* Mobile View */}
  <div className="d-flex d-md-none flex-column gap-2 mobile-sm">
    {/* Row 1: Title + Search */}
    <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
      <h4 className="mb-0">User Roles</h4>

      <div className="flex-grow-1">
        <CInputGroup>
          <CInputGroupText>
            <CIcon icon={cilSearch} />
          </CInputGroupText>
          <CFormInput placeholder="Search Name" value={searchQuery} onChange={handleSearch} />
        </CInputGroup>
      </div>
    </div>

    {/* Row 2: Buttons */}
    <div className="d-flex justify-content-start gap-2 flex-wrap" size="sm">
      <CButton color="light" className="d-flex align-items-center gap-1" onClick={handleDelete}>
        <CIcon icon={cilTrash} /> Delete
      </CButton>

      <CButton
        color="light"
        className="d-flex align-items-center gap-1 position-relative"
        onClick={() => {
          const appliedFilters = getValidFilters(filters);
          setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
          setUserFilterModalVisible(true);
        }}
      >
        <CIcon icon={cilFilter} />
        {filtersApplied === true && (
          <span className="position-absolute top-0 end-0 filter-dot" />
        )}
        Filters
      </CButton>

      <CButton
        color="primary"
        className="d-flex align-items-center gap-1 text-white"
        onClick={() => setUserModalVisible(true)}
      >
        <CIcon icon={cilPlus} /> Create
      </CButton>

      {renderToasts}
    </div>
  </div>
</div>


        {/* Table */}
        <CustomTable apiFunction={getUsers} columns={userColumns} searchQuery={searchQuery} apiQueryParams={filters} refresh={refresh} scopedColumns={scopedColumns}  keys={keys} nonSortableColumns={['select', 'action','info']} 
          // stickyColumns={[0,1,2,3,4]} 
          {...(isDesktop ? { stickyColumns: [0, 1, 2, 3, 4] } : {})}
         selectedIds={selectedRows}
        onSelectionChange={handleSelectionChange}/>

        
      {/* Modal Component */}
      <AddUserModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)}   onUserCreated={handleUserCreated}/>
       {/* Filter Modal */}
       <UserFilterModal
        isVisible={UserFiltermodalVisible}
        onClose={() => {
          setUserFilterModalVisible(false)
          setTempFilters({})  
        }}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={() => {
          applyFilters()
        }}
      />  
      <EditUserModal
        isVisible={ShowEditModal}
        onClose={() => setShowEditModal(false)} // Function to close modal
        userId={UserIdToEdit}                  // Pass the userId to the modal
        onUserUpdated={handleUserUpdated}      // Optional: handle user update if needed
      />
        <DeleteModal
        isVisible={deleteModalVisible}
        onClose={cancelDelete}
        confirmDelete={confirmDelete}
        cancelDelete={cancelDelete}
        text='Are you sure you want to delete the selected users?'
      />

      </CCardBody>
    </CCard>
  )
}

export default Dashboard
