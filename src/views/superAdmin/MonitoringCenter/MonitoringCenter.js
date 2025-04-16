import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CFormCheck,
  CTooltip,
} from '@coreui/react-pro'
import CustomTable from 'src/views/smart-table/CustomTable.js'
import {
  getUsers,
  getPracticeList,
  getPractice,
  getMonitoringCenter,
  getMonitoringCenterList,
} from 'src/service/admin.js'
import monitoringCenterColumns from './_tableColumns'
import { cilSearch, cilFilter, cilTrash, cilPlus, cilInfo, cilPencil } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddMonitoringCenterModal from 'src/components/models/technician/MonitoringCenter.js'
import MonitoringCenterFilterModal from 'src/components/models/technician/MonitoringFilter.js'
import EditMonitoringCenterModal from '../../../components/models/technician/EditMonitoringCenter'
import DeleteModal from '../../../components/models/Delete'
import useToast from 'src/utils/toast.js'
import { searchConfig } from '../../../utils/tableFilter'
import _ from 'lodash'
import moment from 'moment'

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [MonitoringCenterModalVisible, setMonitoringCenterModalVisible] = useState(false)
  const [monitoringCenterFiltermodalVisible, setMonitoringCenterFilterModalVisible] =
    useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [refresh, setRefresh] = useState(Date.now())
  const [selectedRows, setSelectedRows] = useState(new Set())
  const { showToast, renderToasts } = useToast()
  const [UserIdToEdit, setUserIdToEdit] = useState(null)
  const [ShowEditModal, setShowEditModal] = useState(false)
  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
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
    const [filtersApplied, setFiltersApplied] = useState(false);

    const getValidFilters = (filters) => {
      const filterKeys = [
        { key: 'monitoringCenter', flag: 'isMonitoringCenterChecked' },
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

  useEffect(() => {
    const filteredKeys = ['monitoringCenter','createdDateRange','updatedDateRange'];
    const hasFiltersApplied = filteredKeys.some(key => filters[key]); 
    setFiltersApplied(hasFiltersApplied);
  }, [filters]);
    
  // import keys for fltering
  const keys = searchConfig?.SuperAdmin

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters) // Track changes within modal
  }

    const applyFilters = () => {
     const appliedFilters = getValidFilters(tempFilters);
    setFilters(appliedFilters) // Apply filters to table
      setMonitoringCenterFilterModalVisible(false); // Close modal
    }

  // Handle when a new user is created
  const handleMonitoringCenterCreated = () => {
    setRefresh(Date.now()) // Updating refresh with a unique timestamp
  }

  // Handle when a new user is created
  const handleUserUpdated = () => {
    setRefresh(Date.now()) // Updating refresh with a unique timestamp
  }

  const handleEditUser = (userId) => {
    setUserIdToEdit(userId) // Store userId to edit
    setShowEditModal(true) // Show the modal
  }

  const scopedColumns = {
    monitoringCenterName: (item) => (
          <td className="fs-6 sticky-column">
                  {item.monitoringCenterName && item.monitoringCenterName.trim() !== '-' 
                    ? _.startCase(item.monitoringCenterName.toLowerCase()) 
                    : '-'}
                </td>
      ),
      monitoringCenterLocationName: (item) => (
            <td className="fs-6 sticky-column">
                    {item.monitoringCenterLocationName && item.monitoringCenterLocationName.trim() !== '-' 
                      ? _.startCase(item.monitoringCenterLocationName.toLowerCase()) 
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
            onClick={() => handleEditUser(item.monitoringCenterLocationId)} // Pass only the userId
            style={{ cursor: 'pointer' }}
          />
        </td>
      )
    },
    createdDate: (item) => {
      const formattedDate = moment(item.createdDate).format('DD/MM/YYYY HH:mm:ss')
      return <td>{formattedDate}</td>
    },
    updatedDate: (item) => {
      const formattedDate = moment(item.updatedDate).format('DD/MM/YYYY HH:mm:ss')
      return <td>{formattedDate}</td>
    },
  }
    return (
      <CCard className="rounded-content-card" style={{ height: '90vh', overflow: 'hidden' }}>
              <CCardBody className="d-flex flex-column" style={{ height: '90%', overflow: 'hidden' }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
            {/* Title */}
            <h4>Monitoring Center</h4>
      
            <div className="d-flex gap-2 align-items-center">
              <CInputGroup style={{ maxWidth: '250px' }}>
                <CInputGroupText>
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput placeholder="Search Name/Location" value={searchQuery} onChange={handleSearch} style={{ 
                whiteSpace: 'nowrap', 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
              }} />
              </CInputGroup>
              <CButton color="light" className="d-flex align-items-center gap-1 position-relative"
                onClick={() => {
                  const appliedFilters = getValidFilters(filters);
    
                  // Only set tempFilters if there are actual filters, else reset to empty
                  setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
      setMonitoringCenterFilterModalVisible(true); // Open the modal
    }}
    >
                <CIcon icon={cilFilter} /> 
                {filtersApplied == true && ( 
        <span 
          className="position-absolute top-0 end-0 filter-dot" />
      )}
                Filters
              </CButton>
              <CButton color="primary" className="d-flex align-items-center gap-1 text-white" onClick={() => setMonitoringCenterModalVisible(true)} >
          <CIcon icon={cilPlus} /> Create
        </CButton>
        {renderToasts}
            </div>
          </div>
             
        {/* Table */}
        <CustomTable
          apiFunction={getMonitoringCenterList}
          columns={monitoringCenterColumns}
          apiQueryParams={filters}
          refresh={refresh}
          scopedColumns={scopedColumns}
          keys={keys}
          nonSortableColumns={['action']}
          stickyColumns={[0,1]} 
        />

        <EditMonitoringCenterModal
          isVisible={ShowEditModal}
          onClose={() => setShowEditModal(false)} // Function to close modal
          monitoringCenterLocationId={UserIdToEdit} // Pass the userId to the modal
          onMonitoringCenterUpdated={handleUserUpdated} // Optional: handle user update if needed
        />
        {/* Modal Component */}
        <AddMonitoringCenterModal
          isVisible={MonitoringCenterModalVisible}
          onClose={() => setMonitoringCenterModalVisible(false)}
          onMonitoringCenterCreated={handleMonitoringCenterCreated}
        />

        {/* Filter Modal */}
        <MonitoringCenterFilterModal
          isVisible={monitoringCenterFiltermodalVisible}
          // onClose={() => setPatientFilterModalVisible(false)}
          onClose={() => {
            setTempFilters({})
            setMonitoringCenterFilterModalVisible(false)
          }}
          filters={tempFilters}
          onFilterChange={handleFilterChange}
          onSave={() => {
            applyFilters()
          }}
        />
      </CCardBody>
    </CCard>
  )
}

export default Dashboard
