import React, { useEffect, useState } from 'react'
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
} from '@coreui/react-pro'
import DateRangePicker from '../../DateRangePicker'
import { getPatientFilterDatas } from '../../../service/technician'

const PatientFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave, pageView, viewPage }) => {
  // States for Created Date range and toggle options

  const [practices, setPractices] = useState([])
  const [deviceTypes, setDeviceTypes] = useState([])
  // const [monitoringStatus, setMonitoringStatus] = useState('on-going');
  const [monitoringStatus, setMonitoringStatus] = useState(
    pageView === 'MCT' ? '' : pageView === 'HOLTER' ? 'on-going' : 'on-going'
  );
  const [reportStatus, setReportStatus] = useState('active')
  const [selectedDevice, setSelectedDevice] = useState(filters.deviceType || '')
  const [selectedPractice, setSelectedPractice] = useState(filters.practice || '')

  const headingStyle = {
    marginBottom: '8px',
    display: 'block',
    // fontWeight: 'bold',
    // fontSize: '14px',
    fontWeight: 600,
    color: '#98A0B4',
  }

  const toggleContainerStyle = {
    display: 'flex',
    borderRadius: '20px',
    overflow: 'hidden',
    // border: '1px solid #007bff',
    border: '1px solid #F2F4F7',
    width: '100%',
    cursor: 'pointer',
    backgroundColor: '#F2F4F7',
  }

  const optionStyle = {
    flex: 1,
    textAlign: 'center',
    padding: '8px',
    fontWeight: 'bold',
    fontSize: '14px',
  }

  const selectedStyle = {
    ...optionStyle,
    backgroundColor: '#007bff',
    color: '#fff',
    borderRadius: '20px', // Full oval shape for selected option
    transition: 'background-color 0.3s, color 0.3s',
  }

  const unselectedStyle = {
    ...optionStyle,
    backgroundColor: '#F2F4F7',
    // color: '#007bff',
    // color: '#98A0B4',
    color: '#6f737a',
  }

  const handleReset = () => {
    setMonitoringStatus('on-going');
    setReportStatus('active')
    setSelectedDevice('')
    setSelectedPractice('')
    onFilterChange({})
  }

  useEffect(() => {
    const fetchFilterDatas = async () => {
      const res = await getPatientFilterDatas()
      const dataToFilter = res.data
      if (dataToFilter) {
        setDeviceTypes(dataToFilter.deviceTypes || [])
        setPractices(dataToFilter.practices || [])
      }
    }
    fetchFilterDatas()
  }, [])

  const handleFilterChange = (updatedFilters) => {
    console.log('Filters updated dynamically:', updatedFilters)
    setTempFilters((prevFilters) => ({ ...prevFilters, ...updatedFilters }))
  }

  const handleSave = () => {
    const filtersToSend = {
      monitoringStatus,
      reportStatus,
      deviceType: selectedDevice || null,
      practice: selectedPractice || null,
    }
    console.log('Final filters to send:', filtersToSend)
    onSave()
    handleClose()
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  return (
    <>
      <CModal visible={isVisible} onClose={onClose} alignment="end" size="md">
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
              <CFormSelect
                value={selectedDevice}
                onChange={(e) => {
                  const selectedId = parseInt(e.target.value, 10) // Convert to number
                  setSelectedDevice(selectedId)
                  onFilterChange({
                    monitoringStatus,
                    reportStatus,
                    deviceType: selectedId,
                    practice: selectedPractice,
                  })
                }}
                aria-label="Device Select"
              >
                <option value="">Select one</option>
                {deviceTypes.map((device) => (
                  <option key={device.id} value={device.id}>
                    {device.name}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
          </CRow>

          <CRow className="mb-3">
            <CCol>
              <span style={headingStyle}>Practice</span>
              <CFormSelect
                value={selectedPractice}
                onChange={(e) => {
                  const selectedId = parseInt(e.target.value, 10) // Convert to number
                  setSelectedPractice(selectedId)
                  onFilterChange({
                    monitoringStatus,
                    reportStatus,
                    deviceType: selectedDevice,
                    practice: selectedId,
                  })
                }}
                aria-label="Practice Select"
              >
                <option value="">Select one</option>
                {practices.map((practice) => (
                  <option key={practice.practicelocationid} value={practice.practicelocationid}>
                    {practice.practicename} - {practice.locationname}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
          </CRow>

          {viewPage === 'HOLTER' && (
            <CRow className="mb-3">
            <CCol>
              <span style={headingStyle}>Monitoring Status</span>
              <div style={toggleContainerStyle}>
                <div
                  style={monitoringStatus === 'on-going' ? selectedStyle : unselectedStyle}
                  onClick={() => {
                    setMonitoringStatus('on-going'); 
                    onFilterChange({
                      monitoringStatus: 'on-going',
                      reportStatus,
                      deviceType: selectedDevice,
                      practice: selectedPractice,
                    });
                  }}
                >
                  On-going
                </div>
                <div
                  style={monitoringStatus === 'completed' ? selectedStyle : unselectedStyle}
                  onClick={() => {
                    setMonitoringStatus('completed'); 
                    onFilterChange({
                      monitoringStatus: 'completed',
                      reportStatus,
                      deviceType: selectedDevice,
                      practice: selectedPractice,
                    });
                  }}
                >
                  Completed
                </div>
              </div>
            </CCol>
          </CRow>
          )}

          <CRow className="mb-3">
            <CCol>
              <span style={headingStyle}>Report Status</span>
              <div style={toggleContainerStyle}>
                <div
                  style={reportStatus === 'active' ? selectedStyle : unselectedStyle}
                  onClick={() => {
                    setReportStatus('active')
                    onFilterChange({
                      monitoringStatus,
                      reportStatus: 'active',
                      deviceType: selectedDevice,
                      practice: selectedPractice,
                    })
                  }}
                >
                  Active
                </div>
                <div
                  style={reportStatus === 'inactive' ? selectedStyle : unselectedStyle}
                  onClick={() => {
                    setReportStatus('inactive')
                    onFilterChange({
                      monitoringStatus,
                      reportStatus: 'inactive',
                      deviceType: selectedDevice,
                      practice: selectedPractice,
                    })
                  }}
                >
                  In-Active
                </div>
              </div>
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-center" style={{ gap: '16px', padding: 8 }}>
          <CButton
            color=""
            style={{ border: '1px solid #98A0B4', width: '40%', padding: '4px 0' }}
            onClick={handleClose}
          >
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '40%', padding: '4px 0' }} onClick={handleSave}>
            Save
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default PatientFilterModal
