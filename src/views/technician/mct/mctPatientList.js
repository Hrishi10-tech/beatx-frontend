import React, { useEffect, useState } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput, CRow, CCol, } from '@coreui/react-pro'
import { getMCTPatients } from '../../../service/technician'
import patientColumns from './_tableColumns'
import { cilSearch, cilFilter, } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import PatientFilterModal from '../../../components/models/technician/TechnicianPatientFilter'
import useToast from 'src/utils/toast.js';
import CustomTable from '../mct-smart-table/CustomTable'
import { FaArrowRight } from "react-icons/fa6";

const Dashboard = () => {
  const [PatientFiltermodalVisible, setPatientFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const [monitoringStatus, setMonitoringStatus] = useState('ongoing');
  const [pageView, setPageView] = useState('MCT')
  const { renderToasts } = useToast();

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };
  const [filters, setFilters] = useState({}); 
  const [tempFilters, setTempFilters] = useState({}); 

  const handleFilterChange = (updatedFilters) => {
    console.log('handleFilterChange ', updatedFilters)
    setTempFilters(updatedFilters); 
  }

  const applyFilters = () => {
    setFilters(tempFilters); 
    setPatientFilterModalVisible(false); 
  }

  const headingStyle = {
    marginBottom: '0', 
    marginRight: '8px', 
    fontWeight: 600,
    color: '#98A0B4',
    fontSize: '15px',
    whiteSpace: 'nowrap', // Prevent text wrapping
    display: 'inline-block', // Change to inline-block
  };

  const toggleContainerStyle = {
    display: 'flex',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid #F2F4F7',
    width: 'auto', // Change from 100% to auto
    minWidth: '200px', // Add minimum width if needed
    cursor: 'pointer',
    backgroundColor: '#F2F4F7',
    justifyContent: 'space-between',
    height: '38px',
  };
  
  const optionStyle = {
    flex: 1,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center', // Vertically center text
    justifyContent: 'center',
    padding: '0 12px', // Wider padding for more spacing
    fontWeight: 'bold',
    fontSize: '14px',
  };
  
  const selectedStyle = {
    ...optionStyle,
    backgroundColor: '#3399FF',
    color: '#fff',
    borderRadius: '20px',
    transition: 'background-color 0.3s, color 0.3s',
  };
  
  const unselectedStyle = {
    ...optionStyle,
    backgroundColor: '#F2F4F7',
    // color: '#98A0B4',
    color: '#3399FF',
  };

  return (
    <>
    <CCard className="rounded-content-card">
      <CCardBody className="animated-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Title */}
          <h2>MCT</h2>

          <div className="d-flex gap-3 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>

            <div className="d-flex align-items-center">
              {/* <span style={headingStyle}>Monitoring Status <FaArrowRight /></span> */}
              <div style={toggleContainerStyle}>
                <div
                  style={monitoringStatus === 'ongoing' ? selectedStyle : unselectedStyle}
                  onClick={() => setMonitoringStatus('ongoing')}
                >
                  On-Going
                </div>
                <div
                  style={monitoringStatus === 'completed' ? selectedStyle : unselectedStyle}
                  onClick={() => setMonitoringStatus('completed')}
                >
                  Completed
                </div>
              </div>
            </div>

            <CButton color="light" className="d-flex align-items-center gap-1" onClick={() => setPatientFilterModalVisible(true)}>
              <CIcon icon={cilFilter} /> Filters
            </CButton>
            {renderToasts()}
          </div>
        </div>
        {/* Table */}
        <CustomTable apiFunction={getMCTPatients} columns={patientColumns} searchQuery={searchQuery} apiQueryParams={filters} monitoringStatus={monitoringStatus} />

       {/* Filter Modal */}
       <PatientFilterModal
        isVisible={PatientFiltermodalVisible}
        onClose={() => setPatientFilterModalVisible(false)}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={applyFilters}
        pageView={pageView}
      />  

      </CCardBody>
    </CCard>
    </>
  )
}

export default Dashboard
