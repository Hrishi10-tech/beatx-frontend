import React, { useState, useEffect } from 'react'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormSelect,
  CFormCheck,
  CRow,
  CCol,
  CFormLabel,
} from '@coreui/react-pro'
import { getDeviceType } from 'src/service/device'
import DateRangePicker from '../../DateRangePicker'
const DeviceFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave }) => {

  const [deviceType,setDeviceType]=useState([])
 
  const [studyStatus, setStudyStatus] = useState('');
  const [deviceStatus, setDeviceStatus] = useState('');
 
  const handleChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value })
  }

  const handleCheckboxChange = (filterKey) => {
    onFilterChange({ ...filters, [filterKey]: !filters[filterKey] })
  }

  const handleSave = () => {
    onSave() 
  }

  useEffect(() => {
    const fetchDeviceType = async () => {
      const res = await getDeviceType()
      setDeviceType(res?.data)
    }
    fetchDeviceType()
  }, [])

  useEffect(() => {
    if (deviceStatus) {
      onFilterChange({ ...filters, deviceStatus })
    }
  }, [deviceStatus])

  useEffect(() => {
    if (studyStatus) {
      onFilterChange({ ...filters, studyStatus })
    }
  }, [studyStatus])

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="end" size="md">
      <CModalHeader></CModalHeader>
      <CModalBody>
        <CRow className="mb-3 d-flex justify-content-between">
          <CCol>
            <CModalTitle className="font-weight-bold">Filter</CModalTitle>
          </CCol>
          <CCol className="text-end">
            <span
              onClick={() =>
                onFilterChange({
                  deviceType: '',
                  isManufactureDateChecked: false,
                  manufactureDateRange: [],
                  isCreatedDateChecked: false,
                  createdDateRange: [],
                  servicedueDateChecked: false,
                  servicedueDateRange: [],
                  studyStatus: '',
                  deviceStatus: '',
                })
              }
              style={{ cursor: 'pointer', color: '#407bff' }}
            >
              Reset all
            </span>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          <CCol>
          <CFormCheck
      // label={<span className="font-weight-bold">User Type</span>}
      checked={filters.isUserTypeChecked}
      onChange={() => handleCheckboxChange('isUserTypeChecked')}
      style={{ borderColor: 'black' }} 
    />
        <CRow className="mb-3">
        <CCol xs="4"> {/* Set width for the label */}
          <label className="font-weight-bold">Device Type</label>
        </CCol>
        <CCol xs="8"> {/* Set width for the dropdown */}
          <CFormSelect
          aria-label="Device Type"
          value={filters.deviceType}
          onChange={(e) => handleChange('deviceType', e.target.value)}
            disabled={!filters.isUserTypeChecked} 
          >
            <option value="">Select one</option>
            {deviceType.map((option) => (
                    <option key={option.value} value={option.name}>
                      {option.name}
                    </option>
                  ))}
          </CFormSelect>        
              </CCol>
            </CRow>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          {/* Modified Date Range */}
          <CCol style={{ position: 'relative' }}>
            <CFormCheck
              label={<span className="font-weight-bold">Manufacture Date</span>}
              checked={filters.isManufactureDateChecked}
              onChange={() => handleCheckboxChange('isManufactureDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.isManufactureDateChecked && (
               <div
               className='date-column'
             >
              <DateRangePicker
                dateRange={filters.manufactureDateRange}
                setDateRange={(range) => handleChange('manufactureDateRange', range)}
              />
              </div>
            )}
          </CCol>
<br></br>
          {/* Created Date Range */}

          <CCol style={{ position: 'relative' }}>
    <CFormCheck
      label={<span className="font-weight-bold">Created Date</span>}
      checked={filters.isCreatedDateChecked}
      onChange={() => handleCheckboxChange('isCreatedDateChecked')}
      style={{ borderColor: 'black' }}
    />
    {filters.isCreatedDateChecked && (
      <div
        className='date-column'
      >
        <DateRangePicker
          dateRange={filters.createdDateRange}
          setDateRange={(range) => handleChange('createdDateRange', range)}
        />
      </div>
    )}
  </CCol>
        </CRow>

        <CRow className="mb-3">
          {/* Modified Date Range */}
          <CCol xs={6} style={{ position: 'relative' ,  marginTop:'25px',marginBottom:'20px'}}>
            <CFormCheck
              label={<span className="font-weight-bold">ServiceDue Date</span>}
              checked={filters.servicedueDateChecked}
              onChange={() => handleCheckboxChange('servicedueDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.servicedueDateChecked && (
              <div
              className='date-column'
            >
              <DateRangePicker
                dateRange={filters.servicedueDateRange}
                setDateRange={(range) => handleChange('servicedueDateRange', range)}
                disabled={!filters.servicedueDateRange}
              />
                  </div>
            )}
          </CCol>
        </CRow>
      </CModalBody>
      <CModalFooter>
        {/* Modified Date Range */}
        <CCol>
        <CFormCheck
              label={<span className="font-weight-bold">Device Status</span>}
              checked={filters.deviceStatusChecked}
              onChange={() => handleCheckboxChange('deviceStatusChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.deviceStatusChecked && (
              <div className="study-status-toggle">
              <button
                className={`toggle-btn ${deviceStatus === 'Assigned - Active' ? 'active' : ''}`}
                onClick={() => setDeviceStatus('Assigned - Active')}
              >
                Assigned
              </button>
              <button
                className={`toggle-btn ${deviceStatus === 'Un-Assigned - In-active' ? 'inactive' : ''}`}
                onClick={() => setDeviceStatus('Un-Assigned - In-active')}
              >
                UnAssigned
              </button>
            </div>
            )}
        </CCol>
        <CCol>
        <CFormCheck
              label={<span className="font-weight-bold">Study Status</span>}
              checked={filters.studyStatusChecked}
              onChange={() => handleCheckboxChange('studyStatusChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.studyStatusChecked && (
              <div className="study-status-toggle">
              <button
                className={`toggle-btn ${studyStatus === 'active' ? 'active' : ''}`}
                onClick={() => setStudyStatus('active')}
              >
                Active
              </button>
              <button
                className={`toggle-btn ${studyStatus === 'inactive' ? 'inactive' : ''}`}
                onClick={() => setStudyStatus('inactive')}
              >
                In-Active
              </button>
            </div>
            )}
        </CCol>
      </CModalFooter>
      <CModalFooter className="d-flex justify-content-between">
        <CButton
          color="transparent"
          onClick={onClose}
          style={{ width: '40%', border: '1px solid black' }}
        >
          Cancel
        </CButton>
        <CButton color="primary" onClick={handleSave} style={{ width: '40%' }}>
          Save
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

export default DeviceFilterModal
