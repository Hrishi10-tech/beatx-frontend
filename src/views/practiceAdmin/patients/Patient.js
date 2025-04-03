import React, { useState,useEffect } from 'react'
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
import {renderStatusBadge,normalizeStatus } from 'src/utils/statusBadges.js';

const Dashboard = () => {
  const [PatientFiltermodalVisible, setPatientFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const {showToast, renderToasts } = useToast();
  const [refresh, setRefresh] = useState(Date.now());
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
  const keys=searchConfig?.PracticeAdmin;
  const getValidFilters = (filters) => {
    const filterKeys = [
      { key: 'deviceType', flag: 'isDeviceTypeChecked' },
      { key: 'studyType', flag: 'isStudyTypeChecked' },
      {key:'deviceStatus'},
      {key:'studyStatus'},
      { key: 'createdDateRange', flag: 'isCreatedDateChecked' },
      { key: 'updatedDateRange', flag: 'isupdatedDateChecked' }
    ];
  
    return filterKeys.reduce((appliedFilters, { key, flag }) => {
      if ((flag ? filters[flag] : true) && filters[key]) {
        appliedFilters[key] = filters[key];
        if (flag) appliedFilters[flag] = filters[flag]; // Preserve the flag if it exists
      }
      return appliedFilters;
    }, {});
  };

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    const appliedFilters = getValidFilters(tempFilters);
    setFilters(appliedFilters) // Apply filters to table
    setPatientFilterModalVisible(false); // Close modal
  }


  
const scopedColumns={
  name: (item) => (
    <td className="fs-6 sticky-column">
    {item.name && item.name.trim() !== '-' 
      ? _.startCase(item.name.toLowerCase()) 
      : '-'}
  </td>
  ),
  physicainAssistantName: (item) => (
    <td className="fs-6 sticky-column">
    {item.physicainAssistantName && item.physicainAssistantName.trim() !== '-' 
      ? _.startCase(item.physicainAssistantName.toLowerCase()) 
      : '-'}
  </td>
  ),
  physicianName: (item) => (
    <td className="fs-6 sticky-column">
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
          {renderStatusBadge(normalizeStatus(item.deviceStatus), "device")}
        </td>
      ),
      studyStatus:(item)=>(
        <td className="fs-6">
         {renderStatusBadge(item.studyStatus, "study")}
      </td>
      ),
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
          <td className='sticky-column'>
            {formattedPhone}
          </td>
        );
      }
}

 useEffect(() => {
    const filteredKeys = ['deviceType','studyType','deviceStatus','studyStatus','createdDateRange','updatedDateRange'];
    const hasFiltersApplied = filteredKeys.some(key => filters[key]); 
    setFiltersApplied(hasFiltersApplied);
  }, [filters]);

  return (
   <CCard className="rounded-content-card" style={{ height: '90vh', overflow: 'hidden' }}>
                <CCardBody className="d-flex flex-column" style={{ height: '90%', overflow: 'hidden' }}>
           <div className="d-flex justify-content-between align-items-center mb-3">
            
          {/* Title */}
          <h4>Patients</h4>
    
          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search Name" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>
            <CButton color="light" className="d-flex align-items-center gap-1 position-relative"onClick={() => {
                      const appliedFilters = getValidFilters(filters);
                      // Only set tempFilters if there are actual filters, else reset to empty
                      setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
                setPatientFilterModalVisible(true); // Open the modal
              }}>
              <CIcon icon={cilFilter} />
              {filtersApplied==true && ( 
        <span 
          className="position-absolute top-0 end-0 filter-dot" />
      )}
               Filters
            </CButton>
      {renderToasts}
          </div>
        </div>

        {/* Table */}
        <CustomTable apiFunction={getPatients} columns={patientColumns} searchQuery={searchQuery} apiQueryParams={filters}  scopedColumns={scopedColumns}  keys={keys} refresh={refresh} stickyColumns={[0,1,2,3]} />

       {/* Filter Modal */}
       <PatientFilterModal
        isVisible={PatientFiltermodalVisible}
        onClose={() => {
          setTempFilters({})
          setPatientFilterModalVisible(false)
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
