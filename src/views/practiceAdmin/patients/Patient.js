import React, { useState } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput,CBadge} from '@coreui/react-pro'
import CustomTable from 'src/views/smart-table/CustomTable.js'
import { getPatients } from 'src/service/practice.js'
import patientColumns from './_tableColumns'
import { cilSearch, cilFilter } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import PatientFilterModal from 'src/components/models/PatientFilter.js'
import useToast from 'src/utils/toast.js';
import { searchConfig } from '../../../utils/tableFilter'
import _ from 'lodash';
import moment from 'moment';
import {renderStatusBadge } from 'src/utils/statusBadges.js';

const Dashboard = () => {
  const [PatientFiltermodalVisible, setPatientFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const {showToast, renderToasts } = useToast();
  const [refresh, setRefresh] = useState(Date.now());
  const handleSearch = (event) => {
    const value = event.target.value
    setSearchQuery(value)

    // Dynamically update filters with searchName
    setFilters((prevFilters) => ({
      ...prevFilters,
      searchName: value, // Add the searchName field
    }));

    setRefresh(Date.now());// Trigger table refresh if needed
  };
  const [filters, setFilters] = useState({}); // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}); // Temporary filters for the modal
// import keys for fltering
  const keys=searchConfig?.PracticeAdmin;
 
  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    setFilters(tempFilters); // Apply filters to table
    setPatientFilterModalVisible(false); // Close modal
  }

  const deviceBadge = (status) => {
    switch (status) {
      case 'Assigned - Active':
        return 'success'
        case 'Assigned':
        return 'success'
      case 'Un-Assigned - In-active':
        return 'danger'
    }
  }

  const statusBadge = (status) => {
    switch (status) {
      case 'active':
        return 'success'
      case 'inactive':
        return 'danger'
    }
  }
  const isEmpty = (value) => {
    return !value || value === 'null' || value === 'undefined' || value === 'NaN' || (Array.isArray(value) && value.length === 0);
  };

  
const scopedColumns={
  name: (item) => (
    <td className="fs-6">
    {item.name && item.name.trim() !== '-' 
      ? _.startCase(item.name.toLowerCase()) 
      : '-'}
  </td>
  ),
  physicainAssistantName: (item) => (
    <td className="fs-6">
    {item.physicainAssistantName && item.physicainAssistantName.trim() !== '-' 
      ? _.startCase(item.physicainAssistantName.toLowerCase()) 
      : '-'}
  </td>
  ),
  physicianName: (item) => (
    <td className="fs-6">
    {item.physicianName && item.physicianName.trim() !== '-' 
      ? _.startCase(item.physicianName.toLowerCase()) 
      : '-'}
  </td>
  ),
  createdBy: (item) => (
    <td className="fs-6">
    {item.createdBy && item.createdBy.trim() !== '-' 
      ? _.startCase(item.createdBy.toLowerCase()) 
      : '-'}
  </td>
  ),
  modifiedBy: (item) => (
    <td className="fs-6">
    {item.modifiedBy && item.modifiedBy.trim() !== '-' 
      ? _.startCase(item.modifiedBy.toLowerCase()) 
      : '-'}
  </td>
  ),
    deviceStatus: (item) => (
        <td className="fs-6">
          {renderStatusBadge(item.deviceStatus, "device")}
        </td>
      ),
      studyStatus:(item)=>(
        <td className="fs-6">
         {renderStatusBadge(item.studyStatus, "study")}
      </td>
      ),
      createdAt: (item) => {
        const formattedDate = moment(item.createdAt).format('MM/DD/YYYY HH:mm:ss');
        return <td>{formattedDate}</td>;
      },
      updatedAt: (item) => {
        const formattedDate = moment(item.updatedAt).format('MM/DD/YYYY HH:mm:ss');
        return <td>{formattedDate}</td>;
      }
}

  return (
   <CCard className="rounded-content-card" style={{ height: '90vh', overflow: 'hidden' }}>
                <CCardBody className="d-flex flex-column" style={{ height: '90%', overflow: 'hidden' }}>
           <div className="d-flex justify-content-between align-items-center mb-3">
          {/* Title */}
          <h2>Patients</h2>
    
          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search Name" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>
            <CButton color="light" className="d-flex align-items-center gap-1" onClick={() => {
                setTempFilters({}); // Initialize tempFilters with current filters
                setPatientFilterModalVisible(true); // Open the modal
              }}>
              <CIcon icon={cilFilter} /> Filters
            </CButton>
      {renderToasts}
          </div>
        </div>

        {/* Table */}
        <CustomTable apiFunction={getPatients} columns={patientColumns} searchQuery={searchQuery} apiQueryParams={filters}  scopedColumns={scopedColumns}  keys={keys} refresh={refresh} />

       {/* Filter Modal */}
       <PatientFilterModal
        isVisible={PatientFiltermodalVisible}
        // onClose={() => setPatientFilterModalVisible(false)}
        onClose={() => {
          setTempFilters({})
          setPatientFilterModalVisible(false)
          applyFilters({})
        }}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={() => {
          applyFilters(tempFilters); // Save and apply the selected filters
          setPatientFilterModalVisible(false); // Close the modal after saving
        }}
      />  

      </CCardBody>
    </CCard>
  )
}

export default Dashboard
