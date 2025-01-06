import React, { useState } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormSelect,
  CRow,
  CCol,
} from '@coreui/react-pro';
import DateRangePicker from '../../DateRangePicker';

const PatientFilterModal = ({ isVisible, onClose }) => {
  // States for Created Date range and toggle options
  const [createdDateRange, setCreatedDateRange] = useState([null, null]);
  const [isCreatedDateChecked, setIsCreatedDateChecked] = useState(false);
  const [modifiedDateRange, setModifiedDateRange] = useState([null, null]);
  const [isModifiedDateChecked, setIsModifiedDateChecked] = useState(false);
  const [monitoringStatus, setMonitoringStatus] = useState('on-going');
  const [reportStatus, setReportStatus] = useState('active');

  const handleReset = () => {
    setCreatedDateRange([null, null]);
    setModifiedDateRange([null, null]);
    setIsCreatedDateChecked(false);
    setIsModifiedDateChecked(false);
    setMonitoringStatus('on-going');
    setReportStatus('active');
  };

  const headingStyle = {
    marginBottom: '8px', 
    display: 'block', 
    // fontWeight: 'bold',
    // fontSize: '14px',
    fontWeight: 600,
    color: '#98A0B4',
  };

  const toggleContainerStyle = {
    display: 'flex',
    borderRadius: '20px',
    overflow: 'hidden',
    // border: '1px solid #007bff',
    border: '1px solid #F2F4F7',
    width: '100%',
    cursor: 'pointer',
    backgroundColor: '#F2F4F7',
  };

  const optionStyle = {
    flex: 1,
    textAlign: 'center',
    padding: '8px',
    fontWeight: 'bold',
    fontSize: '14px',
  };

  const selectedStyle = {
    ...optionStyle,
    backgroundColor: '#007bff',
    color: '#fff',
    borderRadius: '20px', // Full oval shape for selected option
    transition: 'background-color 0.3s, color 0.3s',
  };

  const unselectedStyle = {
    ...optionStyle,
    backgroundColor: '#F2F4F7',
    // color: '#007bff',
    color: '#98A0B4',
  };

  return (
    <>
      <CModal visible={isVisible} onClose={onClose} alignment="end" size="sm">
        <CModalHeader></CModalHeader>
        <CModalBody>
          <CRow className="mb-3 d-flex justify-content-between">
            <CCol>
              <CModalTitle style={{ fontWeight: 600 }}>Filter</CModalTitle>
            </CCol>
            <CCol className="text-end">
              <span onClick={handleReset} style={{ cursor: 'pointer', color: '#407bff' }}>
                Reset all
              </span>
            </CCol>
          </CRow>

          <CRow className="mb-3">
            <CCol>
              <span style={headingStyle}>Device</span>
              <CFormSelect aria-label="Device Select">
                <option>Select one</option>
              </CFormSelect>
            </CCol>
          </CRow>

          <CRow className="mb-3">
            <CCol>
              <span style={headingStyle}>Practice</span>
              <CFormSelect aria-label="Practice Select">
                <option>Select one</option>
              </CFormSelect>
            </CCol>
          </CRow>

          <CRow className="mb-3">
            <CCol>
              <span style={headingStyle}>Monitoring Status</span>
              <div style={toggleContainerStyle}>
                <div
                  style={monitoringStatus === 'on-going' ? selectedStyle : unselectedStyle}
                  onClick={() => setMonitoringStatus('on-going')}
                >
                  On-going
                </div>
                <div
                  style={monitoringStatus === 'completed' ? selectedStyle : unselectedStyle}
                  onClick={() => setMonitoringStatus('completed')}
                >
                  Completed
                </div>
              </div>
            </CCol>
          </CRow>

          <CRow className="mb-3">
            <CCol>
              <span style={headingStyle}>Report Status</span>
              <div style={toggleContainerStyle}>
                <div
                  style={reportStatus === 'active' ? selectedStyle : unselectedStyle}
                  onClick={() => setReportStatus('active')}
                >
                  Active
                </div>
                <div
                  style={reportStatus === 'inactive' ? selectedStyle : unselectedStyle}
                  onClick={() => setReportStatus('inactive')}
                >
                  In-Active
                </div>
              </div>
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter
          className="d-flex justify-content-center"
          style={{ gap: '16px', padding: 8 }}
        >
          <CButton color="" style={{ border:'1px solid #98A0B4', width: '40%', padding: '4px 0' }} onClick={onClose}>
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '40%', padding: '4px 0' }}>
            Save
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default PatientFilterModal;
