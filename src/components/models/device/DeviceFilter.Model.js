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
const UserFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave }) => {

  const [deviceType,setDeviceType]=useState([])
 

 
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
      console.log(res)
      setDeviceType(res?.data)
    }
    fetchDeviceType()
  }, [])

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
                  userType: '',
                  isUserTypeChecked: false,
                  practice: '',
                  isPracticeChecked: false,
                })
              }
              style={{ cursor: 'pointer', color: 'blue' }}
            >
              Reset all
            </span>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          <CCol>
            {/* Only render the label and dropdown side by side when the checkbox is checked */}
            <CRow className="mb-3">
              <CCol xs="4">
                {' '}
                {/* Set width for the label */}
                <label className="font-weight-bold">Device</label>
              </CCol>
              <CCol xs="8">
                {' '}
                {/* Set width for the dropdown */}
                <CFormSelect
                  aria-label="Device Type"
                  value={filters.deviceType}
                  onChange={(e) => handleChange('device type', e.target.value)}
                >
                  <option value="">Select one</option>
                  {deviceType.map((option) => (
                    <option key={option.value} value={option.id}>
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
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Manufacture Date</span>}
              checked={filters.isupdatedDateChecked}
              onChange={() => handleCheckboxChange('isupdatedDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.isupdatedDateChecked && (
              <DateRangePicker
                dateRange={filters.updatedDateRange}
                setDateRange={(range) => handleChange('updatedDateRange', range)}
              />
            )}
          </CCol>

          {/* Created Date Range */}

          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Created Date</span>}
              checked={filters.isCreatedDateChecked}
              onChange={() => handleCheckboxChange('isCreatedDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.isCreatedDateChecked && (
              <DateRangePicker
                dateRange={filters.createdDateRange}
                setDateRange={(range) => handleChange('createdDateRange', range)}
                disabled={!filters.isCreatedDateChecked}
              />
            )}
          </CCol>
        </CRow>

        <CRow className="mb-3">
          {/* Modified Date Range */}
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">ServiceDue Date</span>}
              checked={filters.servicedueDateChecked}
              onChange={() => handleCheckboxChange('servicedueDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.servicedueDateChecked && (
              <DateRangePicker
                dateRange={filters.servicedueDateChecked}
                setDateRange={(range) => handleChange('servicedueDateChecked', range)}
              />
            )}
          </CCol>
        </CRow>
      </CModalBody>
      <CModalFooter>
        {/* Modified Date Range */}
        <CCol>
          <CFormLabel>Device Status</CFormLabel>
          <div class="switch-toggle">
            <input class="switch-toggle-checkbox" type="checkbox" id="pricing-plan-switch"  />
            <label class="switch-toggle-label" for="pricing-plan-switch">
              <span>Assigned</span>
              <span>Un-Assigned</span>
            </label>
          </div>
        </CCol>
        <CCol>
          <CFormLabel>Study Status</CFormLabel>
          <div class="switch-toggle">
            <input class="switch-toggle-checkbox" type="checkbox" id="pricing-plan-switch" />
            <label class="switch-toggle-label" for="pricing-plan-switch">
              <span>Active</span>
              <span>in-Active</span>
            </label>
          </div>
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

export default UserFilterModal
