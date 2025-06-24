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
import React, { useState, useEffect } from 'react'
import Select from 'react-select'

import { getDeviceType } from 'src/service/device'
import { studyStatusOptions, deviceStatusOptions } from 'src/utils/Utility'

import DateRangePicker from '../DateRangePicker'
const PracticeDeviceFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave }) => {
  const [deviceType, setDeviceType] = useState([])
  // const [studyStatus, setStudyStatus] = useState('');
  // const [deviceStatus, setDeviceStatus] = useState('');

  const fetchDeviceType = async () => {
    const res = await getDeviceType()
    setDeviceType(res?.data)
  }

  useEffect(() => {
    if (isVisible) {
      fetchDeviceType()
    }
  }, [isVisible])

  // useEffect(() => {
  //     if (deviceStatus) {
  //       onFilterChange({ ...filters, deviceStatus })
  //     }
  //   }, [deviceStatus])

  // useEffect(() => {
  //   if (studyStatus) {
  //     onFilterChange({ ...filters, studyStatus })
  //   }
  // }, [studyStatus])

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
    <CModal visible={isVisible} onClose={onClose} alignment="end" backdrop="static">
      <CModalHeader></CModalHeader>
      <CModalBody>
        <CRow className="mb-3 d-flex justify-content-between">
          <CCol>
            <CModalTitle className="font-weight-bold">Filter</CModalTitle>
          </CCol>
          <CCol className="text-end">
            <span
              onClick={() => {
                // setDeviceStatus("");  // Reset Device Status
                // setStudyStatus("");   // Reset Study Status
                onFilterChange({
                  deviceType: '',
                  manufactureDateRange: null,
                  isManufactureDateChecked: false,
                  serviceDueDateRange: null,
                  isServiceDueDateChecked: false,
                  createdDateRange: null,
                  isCreatedDateChecked: null,
                  deviceStatus: '', // No flag
                  studyStatus: '', // No flag
                }) // Clear all filters
              }}
              style={{ cursor: 'pointer', color: '#407bff' }}
            >
              Reset all
            </span>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          <CCol>
            <CFormLabel>Device Type</CFormLabel>
            <CFormSelect
              aria-label="Device Type"
              value={filters.deviceType}
              onChange={(e) => handleChange('deviceType', e.target.value)}
            >
              <option value="">Select one</option>
              {Array.isArray(deviceType) &&
                deviceType.map((option) => (
                  <option key={option.name} value={option.name}>
                    {option.name}
                  </option>
                ))}
            </CFormSelect>
          </CCol>
        </CRow>

        {/* Manufacture Date Range */}
        <CRow className="mb-3">
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Manufacture Date</span>}
              checked={filters.isManufactureDateChecked}
              onChange={() => handleCheckboxChange('isManufactureDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.isManufactureDateChecked && (
              <DateRangePicker
                dateRange={filters.manufactureDateRange}
                setDateRange={(range) => handleChange('manufactureDateRange', range)}
                disabled={!filters.isManufactureDateChecked}
              />
            )}
          </CCol>

          {/* Service Due Date Range */}
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Service Due Date</span>}
              checked={filters.isServiceDueDateChecked}
              onChange={() => handleCheckboxChange('isServiceDueDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.isServiceDueDateChecked && (
              <DateRangePicker
                dateRange={filters.serviceDueDateRange}
                setDateRange={(range) => handleChange('serviceDueDateRange', range)}
              />
            )}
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
        </CRow>

        <CRow className="mb-3">
          <CCol>
            <span className="font-weight-bold">Device Status</span>
            {/* <div className="study-status-toggle">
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
            </div> */}
            <Select
              className="mt-2"
              options={deviceStatusOptions}
              value={
                deviceStatusOptions.find((option) => option.value === filters.deviceStatus) || null
              }
              onChange={(selected) => handleChange('deviceStatus', selected.value)}
              placeholder="Select Status"
              isSearchable
              styles={{
                menuList: (provided) => ({
                  ...provided,
                  maxHeight: '140px', // ~4 items * 40px each
                  overflowY: 'auto',
                }),
              }}
            />
          </CCol>
          <CCol>
            <span className="font-weight-bold">Study Status</span>
            {/* <div className="study-status-toggle">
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
            </div> */}
            <Select
              className="mt-2"
              options={studyStatusOptions}
              value={
                studyStatusOptions.find((option) => option.value === filters.studyStatus) || null
              }
              onChange={(selected) => handleChange('studyStatus', selected.value)}
              placeholder="Select Status"
              isSearchable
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
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Cancel
        </CButton>
        <CButton color="primary" onClick={handleSave}>
          Save
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

export default PracticeDeviceFilterModal
