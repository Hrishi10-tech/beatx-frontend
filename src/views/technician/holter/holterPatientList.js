import React, { useEffect, useState } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput } from '@coreui/react-pro'
// import CustomTable from 'src/views/smart-table/CustomTable.js'
import patientColumns from './_tableColumns'
import { cilSearch, cilFilter } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { getHolterPatients } from '../../../service/technician'
import PatientFilterModal from '../../../components/models/technician/TechnicianPatientFilter'
import useToast from 'src/utils/toast.js';
import CustomTable from '../mct-smart-table/CustomTable'

const Dashboard = () => {
  const [PatientFiltermodalVisible, setPatientFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const [pageView, setPageView] = useState('HOLTER')
  const { renderToasts } = useToast();

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };
  const [filters, setFilters] = useState({}); // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}); // Temporary filters for the modal

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    setFilters(tempFilters); // Apply filters to table
    setPatientFilterModalVisible(false); // Close modal
  }

  return (
    <>
    <CCard className="rounded-content-card">
      <CCardBody className="animated-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Title */}
          <h2>MCT</h2>

          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>
            <CButton color="light" className="d-flex align-items-center gap-1" onClick={() => setPatientFilterModalVisible(true)}>
              <CIcon icon={cilFilter} /> Filters
            </CButton>
      {renderToasts()}
          </div>
        </div>
        {/* Table */}
        <CustomTable apiFunction={getHolterPatients} columns={patientColumns} searchQuery={searchQuery} apiQueryParams={filters} />

       {/* Filter Modal */}
       <PatientFilterModal
        isVisible={PatientFiltermodalVisible}
        onClose={() => setPatientFilterModalVisible(false)}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={applyFilters}
        viewPage={pageView}
      />  

      </CCardBody>
    </CCard>
    </>
  )
}

export default Dashboard
