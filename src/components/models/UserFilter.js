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
} from '@coreui/react-pro'
import _ from 'lodash'
import React, { useState, useEffect } from 'react'
import Select from 'react-select'

import { getPractice, getMonitoringCenter } from 'src/service/admin.js'

import DateRangePicker from '../DateRangePicker'

const UserFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave }) => {
  const [practiceOptions, setPracticeOptions] = useState([])
  const [monitoringOptions, setMonitoringOptions] = useState([])

  const userTypeOptions = [
    { label: 'Device Admin', value: 'device_admin' },
    { label: 'Practice Admin', value: 'practice_admin' },
    { label: 'Physician', value: 'physician' },
    { label: 'Physician Assistant', value: 'physician_assistant' },
    { label: 'Technician', value: 'technician' },
  ]

  const fetchPracticeNames = async () => {
    const practiceData = await getPractice()
    const practiceOptions = practiceData.map((item) => item.name)
    setPracticeOptions(practiceOptions)
  }

  const fetchMonitoringCenter = async () => {
    const response = await getMonitoringCenter()
    setMonitoringOptions(response.map((item) => item.name))
  }
  useEffect(() => {
    fetchPracticeNames()
    fetchMonitoringCenter()
  }, [])

  const handleChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value })
  }

  const handleCheckboxChange = (filterKey) => {
    onFilterChange({ ...filters, [filterKey]: !filters[filterKey] })
  }

  const handleSave = () => {
    onSave() // Apply filters when Save is clicked
  }

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" backdrop="static">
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
                  isUserTypeChecked: false,
                  userType: '',
                  isPracticeChecked: false,
                  practice: '',
                  isMonitoringChecked: false,
                  monitoring: '',
                  isCreatedDateChecked: false,
                  createdDateRange: null,
                  isupdatedDateChecked: false,
                  updatedDateRange: null,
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
            {/* Only render the label and dropdown side by side when the checkbox is checked */}
            <CRow className="mb-3">
              <CCol xs="4">
                {' '}
                {/* Set width for the label */}
                <label className="font-weight-bold">User Type</label>
              </CCol>
              <CCol xs="8">
                {' '}
                {/* Set width for the dropdown */}
                <CFormSelect
                  aria-label="User Type"
                  value={filters.userType}
                  onChange={(e) => handleChange('userType', e.target.value)}
                  disabled={!filters.isUserTypeChecked}
                  placeholder="Select One"
                >
                  <option value="">Select one</option>
                  {userTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>
          </CCol>
        </CRow>

        {/* Practice */}
        <CRow className="mb-3">
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Practice</span>}
              checked={filters.isPracticeChecked}
              onChange={() => handleCheckboxChange('isPracticeChecked')}
              style={{ borderColor: 'black' }}
            />
            <Select
              id="practice"
              options={practiceOptions.map((practiceName) => ({
                value: practiceName,
                label: _.startCase(practiceName),
              }))}
              value={
                filters.practice
                  ? { value: filters.practice, label: _.startCase(filters.practice) }
                  : null
              }
              onChange={(selectedOption) => handleChange('practice', selectedOption.value)}
              placeholder="Select Practice"
              isSearchable
              isDisabled={!filters.isPracticeChecked} // Disable when checkbox is not checked
              styles={{
                menuList: (provided) => ({
                  ...provided,
                  maxHeight: '140px', // ~4 items * 40px each
                  overflowY: 'auto',
                }),
              }}
              className="mb-3 dark-dropdown-select"
              classNamePrefix="custom-select"
            />
          </CCol>
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Monitoring Center</span>}
              checked={filters.isMonitoringChecked}
              onChange={() => handleCheckboxChange('isMonitoringChecked')}
              style={{ borderColor: 'black' }}
            />
            <Select
              className="mb-3 dark-dropdown-select"
              classNamePrefix="custom-select"
              id="monitoring"
              options={monitoringOptions.map((monitoringName) => ({
                value: monitoringName,
                label: _.startCase(monitoringName),
              }))}
              value={
                filters.monitoring
                  ? { value: filters.monitoring, label: _.startCase(filters.monitoring) }
                  : null
              }
              onChange={(selectedOption) => handleChange('monitoring', selectedOption.value)}
              placeholder="Select MonitoringCenter"
              isSearchable
              isDisabled={!filters.isMonitoringChecked} // Disable when checkbox is not checked
              styles={{
                menuList: (provided) => ({
                  ...provided,
                  maxHeight: '140px', // ~4 items * 40px each
                  overflowY: 'auto',
                }),
              }}
            />
          </CCol>
        </CRow>

        {/* Created Date Range */}
        <CRow className="mb-3">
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

          {/* Modified Date Range */}
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Modified Date</span>}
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
        </CRow>
      </CModalBody>
      <CModalFooter className="d-flex justify-content-between">
        <CButton color="secondary" onClick={onClose} style={{ width: '40%' }}>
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
