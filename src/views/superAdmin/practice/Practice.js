import React, { useState,useEffect } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput,CFormCheck ,CTooltip} from '@coreui/react-pro'
import CustomTable from 'src/views/smart-table/CustomTable.js'
import { getUsers,getPracticeList,getPractice } from 'src/service/admin.js'
import practiceColumns from './_tableColumns'
import { cilSearch, cilFilter, cilTrash, cilPlus,cilInfo,cilPencil } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddPracticeModal from 'src/components/models/Practice.js'
import PracticeFilterModal from 'src/components/models/PracticeFilter.js'
import EditPracticeModal from '../../../components/models/EditPractice'
import DeleteModal from '../../../components/models/Delete'
import useToast from 'src/utils/toast.js';
import { searchConfig } from '../../../utils/tableFilter'
import _ from 'lodash';
import moment from 'moment';

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [PracticeModalVisible, setPracticeModalVisible] = useState(false)
  const [practiceFiltermodalVisible, setPracticeFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const [refresh, setRefresh] = useState(Date.now());
  const [selectedRows, setSelectedRows] = useState(new Set());
  const {showToast, renderToasts } = useToast();
  const[UserIdToEdit,setUserIdToEdit]=useState(null)
  const[ShowEditModal,setShowEditModal]=useState(false)
  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const [filtersApplied, setFiltersApplied] = useState(false);
  const handleSearch = (event) => {
    const value = event.target.value
    setSearchQuery(value)

    // Dynamically update filters with searchName
    setFilters((prevFilters) => ({
      ...prevFilters,
      searchName: value.trim(), // Add the searchName field
    }));

    setRefresh(Date.now());// Trigger table refresh if needed
  };
  const [filters, setFilters] = useState({}); // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}); // Temporary filters for the modal

// import keys for fltering
  const keys=searchConfig?.SuperAdmin;

  const getValidFilters = (filters) => {
    const filterKeys = [
      { key: 'practice', flag: 'isPracticeChecked' },
      { key: 'createdDateRange', flag: 'isCreatedDateChecked' },
      { key: 'updatedDateRange', flag: 'isupdatedDateChecked' }
    ];
  
    return filterKeys.reduce((appliedFilters, { key, flag }) => {
      if (filters[flag] && filters[key]) {
        appliedFilters[key] = filters[key];
        appliedFilters[flag] = filters[flag];
      }
      return appliedFilters;
    }, {});
  };
 const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions(response.map(practice => ({ label: practice.name, value: practice.id })))
  }

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    const appliedFilters = getValidFilters(tempFilters);
    setFilters(appliedFilters) // Apply filters to table
    setPracticeFilterModalVisible(false); // Close modal
  }

  // Handle when a new user is created
  const handlePracticeCreated = () => {
    setRefresh(Date.now()); // Updating refresh with a unique timestamp
    // setUserModalVisible(false); // Close the modal after user is created
};

 // Handle when a new user is created
 const handleUserUpdated = () => {
  setRefresh(Date.now()); // Updating refresh with a unique timestamp
  // setUserModalVisible(false); // Close the modal after user is created
}

const handleEditUser = (userId) => {
  setUserIdToEdit(userId)  // Store userId to edit
  setShowEditModal(true)   // Show the modal
}

useEffect(() => {
  const filteredKeys = ['practice','createdDateRange','updatedDateRange'];
  const hasFiltersApplied = filteredKeys.some(key => filters[key]); 
  setFiltersApplied(hasFiltersApplied);
}, [filters]);

const scopedColumns={
  practiceName: (item) => (
         <td className="fs-6">
                 {item.practiceName && item.practiceName.trim() !== '-' 
                   ? _.startCase(item.practiceName.toLowerCase()) 
                   : '-'}
               </td>
      ),
      practiceLocationName: (item) => (
        <td className="fs-6">
                {item.practiceLocationName && item.practiceLocationName.trim() !== '-' 
                  ? _.startCase(item.practiceLocationName.toLowerCase()) 
                  : '-'}
              </td>
     ),
     primaryContactName: (item) => (
      <td className="fs-6">
              {item.primaryContactName && item.primaryContactName.trim() !== '-' 
                ? _.startCase(item.primaryContactName.toLowerCase()) 
                : '-'}
            </td>
   ),
    deviceCounts: (item) => {
        const { deviceCounts } = item; // Object containing counts for devices
        const subColumns = [
          { key: 'iBeat Lite', label: 'iBeat Lite' },
          { key: 'iBeat Pro', label: 'iBeat Pro' },
          { key: 'iBeat Ultra', label: 'iBeat Ultra' },
        ];
      
        return (
          <td style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-around' }}>
              {subColumns.map((col) => (
                <span key={col.key}>
                  {deviceCounts?.[col.key] || 0}
                </span>
              ))}
            </div>
          </td>
        );
      },
action: (item) => {
  return (
      <td>
              <CIcon 
                icon={cilPencil}
                size="lg"
                onClick={() => handleEditUser(item.practiceLocationId)}  // Pass only the userId
                style={{ cursor: 'pointer' }}
               />
      </td>
  );
},
createdDate: (item) => {
  const formattedDate = moment(item.createdDate).format('DD/MM/YYYY HH:mm:ss');
  return <td>{formattedDate}</td>;
},
updatedDate: (item) => {
  const formattedDate = moment(item.updatedDate).format('DD/MM/YYYY HH:mm:ss');
  return <td>{formattedDate}</td>;
}
}
  return (
      <CCard className="rounded-content-card" style={{ height: '90vh', overflow: 'hidden' }}>
         <CCardBody className="d-flex flex-column" style={{ height: '90%', overflow: 'hidden' }}>
         <div className="mb-3">
  {/* Desktop View */}
  <div className="d-none d-md-flex justify-content-between align-items-center">
    <h4 className="mb-0">Practice</h4>

    <div className="d-flex gap-2 align-items-center">
      <CInputGroup style={{ maxWidth: '250px' }}>
        <CInputGroupText>
          <CIcon icon={cilSearch} />
        </CInputGroupText>
        <CFormInput placeholder="Search Name/Location" value={searchQuery} onChange={handleSearch} />
      </CInputGroup>

      <CButton
        color="light"
        className="d-flex align-items-center gap-1 position-relative"
        onClick={() => {
          const appliedFilters = getValidFilters(filters);
          setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
          setPracticeFilterModalVisible(true);
        }}
      >
        <CIcon icon={cilFilter} />
        {filtersApplied && <span className="position-absolute top-0 end-0 filter-dot" />}
        Filters
      </CButton>

      <CButton
        color="primary"
        className="d-flex align-items-center gap-1 text-white"
        onClick={() => setPracticeModalVisible(true)}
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
      <h5 className="mb-0">Practice</h5>
      <div className="flex-grow-1">
        <CInputGroup>
          <CInputGroupText>
            <CIcon icon={cilSearch} />
          </CInputGroupText>
          <CFormInput placeholder="Search Name/Location" value={searchQuery} onChange={handleSearch} />
        </CInputGroup>
      </div>
    </div>

    {/* Row 2: Buttons */}
    <div className="d-flex flex-wrap gap-2 justify-content-start">
      <CButton
        color="light"
        className="d-flex align-items-center gap-1 position-relative"
        onClick={() => {
          const appliedFilters = getValidFilters(filters);
          setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
          setPracticeFilterModalVisible(true);
        }}
      >
        <CIcon icon={cilFilter} />
        {filtersApplied && <span className="position-absolute top-0 end-0 filter-dot" />}
        Filters
      </CButton>

      <CButton
        color="primary"
        className="d-flex align-items-center gap-1 text-white"
        onClick={() => setPracticeModalVisible(true)}
      >
        <CIcon icon={cilPlus} /> Create
      </CButton>

      {renderToasts}
    </div>
  </div>
</div>


        {/* Table */}
        <CustomTable apiFunction={getPracticeList} columns={practiceColumns} searchQuery={searchQuery} apiQueryParams={filters} refresh={refresh} scopedColumns={scopedColumns}  keys={keys}  nonSortableColumns={[ 'action']} />

        <EditPracticeModal
        isVisible={ShowEditModal}
        onClose={() => setShowEditModal(false)} // Function to close modal
        practiceLocationId={UserIdToEdit}                  // Pass the userId to the modal
        onPracticeUpdated={handleUserUpdated}      // Optional: handle user update if needed
      />
      {/* Modal Component */}
<AddPracticeModal isVisible={PracticeModalVisible} onClose={() => setPracticeModalVisible(false)}   fetchPracticesList={fetchPractices} onPracticeCreated={handlePracticeCreated}/>

 {/* Filter Modal */}
       <PracticeFilterModal
        isVisible={practiceFiltermodalVisible}
        onClose={() => {
          setTempFilters({})
          setPracticeFilterModalVisible(false)
        }}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={() => {
          applyFilters(tempFilters)
        }}
      />  
      </CCardBody>
    </CCard>
  )
}

export default Dashboard
