import React, { useEffect, useState } from 'react'
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CRow,
  CCol,
  CModalTitle,
  CFormLabel,
  CFormInput,
  CFormCheck,
  CFormSelect,
} from '@coreui/react-pro'
import DateRangePicker from '../../DateRangePicker'
import Select from 'react-select'
import { getDeviceType } from 'src/service/device'
import { studyStatusOptions, deviceStatusOptions } from 'src/utils/Utility'

const MonitoringPatientFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave }) => {
  const [deviceType, setDeviceType] = useState([])
  const handleChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value })
  }

  const handleCheckboxChange = (filterKey) => {
    onFilterChange({ ...filters, [filterKey]: !filters[filterKey] })
  }

  const handleSave = () => {
    onSave()
  }

  const handleClose = () => {
    onFilterChange({})
    onClose()
  }

  useEffect(() => {
    const fetchDeviceType = async () => {
      const res = await getDeviceType()
      setDeviceType(res?.data)
    }
    fetchDeviceType()
  }, [])

  const DURATION_TYPE_OPTIONS = [
    { value: 'mins', label: 'Minutes' },
    { value: 'hours', label: 'Hours' },
    { value: 'days', label: 'Days' },
  ]

  // Helper function to get placeholder text based on duration type
  const getDurationPlaceholder = (durationType) => {
    const option = DURATION_TYPE_OPTIONS.find((opt) => opt.value === durationType)
    return option ? `Enter ${option.label.toLowerCase()}` : 'Select duration type first'
  }

  // Helper function to get max value based on duration type
  const getDurationMaxValue = (durationType) => {
    switch (durationType) {
      case 'mins':
        return 1440 // 24 hours in minutes
      case 'hours':
        return 168 // 7 days in hours
      case 'days':
        return 365 // 1 year in days
      default:
        return 999
    }
  }

  return (
    <CModal visible={isVisible} onClose={handleClose} alignment="center" size="sm">
      <CModalHeader className="border-0"></CModalHeader>
      <div style={{ borderTop: '1px solid #dee2e6', margin: 0 }}></div>
      <CModalBody>
        <CRow className="mb-3 d-flex justify-content-between">
          <CCol>
            <CModalTitle className="font-weight-bold">Filter</CModalTitle>
          </CCol>
          <CCol className="text-end">
            <span
              onClick={() => {
                onFilterChange({}) // Clear all filters
              }}
              style={{ cursor: 'pointer', color: '#407bff' }}
            >
              Reset all
            </span>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Device Type</span>}
              checked={filters.isDeviceTypeChecked}
              onChange={() => handleCheckboxChange('isDeviceTypeChecked')}
              style={{ borderColor: 'black' }}
            />
            <CRow className="mb-3">
              <CCol style={{ position: 'relative' }}>
                <CFormSelect
                  aria-label="Device Type"
                  value={filters.deviceType}
                  onChange={(e) => handleChange('deviceType', e.target.value)}
                  disabled={!filters.isDeviceTypeChecked}
                >
                  <option value="">Select one</option>
                  {deviceType.map((option) => (
                    <option key={option.name} value={option.name}>
                      {option.name}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Days Prescribed</span>}
              checked={filters.isDaysPrescribedChecked}
              onChange={() => handleCheckboxChange('isDaysPrescribedChecked')}
              style={{ borderColor: 'black' }}
            />

            {/* Duration Type and Duration Input Row */}
            <CRow className="mb-3">
              <CCol md={6} style={{ position: 'relative' }}>
                <CFormLabel className="small text-muted">Duration Type</CFormLabel>
                <CFormSelect
                  aria-label="Duration Type"
                  value={filters.durationType || ''}
                  onChange={(e) => {
                    handleChange('durationType', e.target.value)
                    // Reset duration when duration type changes
                    if (filters.duration) {
                      handleChange('duration', '')
                    }
                  }}
                  disabled={!filters.isDaysPrescribedChecked}
                >
                  <option value="">Select Type</option>
                  {DURATION_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>

              <CCol md={6} style={{ position: 'relative' }}>
                <CFormLabel className="small text-muted">Duration Value</CFormLabel>
                <CFormInput
                  type="number"
                  min={1}
                  max={getDurationMaxValue(filters.durationType)}
                  step={1}
                  placeholder={getDurationPlaceholder(filters.durationType)}
                  value={filters.duration || ''}
                  onChange={(e) => handleChange('duration', e.target.value)}
                  disabled={!filters.isDaysPrescribedChecked || !filters.durationType}
                />
              </CCol>
            </CRow>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          <CCol style={{ position: 'relative' }}>
            <CFormCheck
              label={<span className="font-weight-bold">Start Date</span>}
              checked={filters.isStartDateChecked}
              onChange={() => handleCheckboxChange('isStartDateChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.isStartDateChecked && (
              <DateRangePicker
                dateRange={filters.startDateRange}
                setDateRange={(range) => handleChange('startDateRange', range)}
              />
            )}
          </CCol>
        </CRow>
        <CRow className="mb-3">
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Device Status</span>}
              checked={filters.deviceStatusChecked}
              onChange={() => handleCheckboxChange('deviceStatusChecked')}
              style={{ borderColor: 'black' }}
            />
            {filters.deviceStatusChecked && (
              <Select
                options={deviceStatusOptions}
                value={
                  deviceStatusOptions.find((option) => option.value === filters.deviceStatus) ||
                  null
                }
                onChange={(selected) => handleChange('deviceStatus', selected.value)}
                placeholder="Select Status"
                isSearchable
                styles={{
                  menu: (provided) => ({
                    ...provided,
                    maxHeight: 150,
                    overflow: 'auto',
                  }),
                }}
              />
            )}
          </CCol>
        </CRow>
        <CCol>
          <CFormCheck
            label={<span className="font-weight-bold">Study Status</span>}
            checked={filters.studyStatusChecked}
            onChange={() => handleCheckboxChange('studyStatusChecked')}
            style={{ borderColor: 'black' }}
          />
          {filters.studyStatusChecked && (
            <Select
              options={studyStatusOptions}
              value={
                studyStatusOptions.find((option) => option.value === filters.studyStatus) || null
              }
              onChange={(selected) => handleChange('studyStatus', selected.value)}
              placeholder="Select Status"
              isSearchable
              styles={{
                menu: (provided) => ({
                  ...provided,
                  maxHeight: 150,
                  overflow: 'auto',
                }),
              }}
            />
          )}
        </CCol>
        <CModalFooter className="d-flex justify-content-center gap-2 mt-4">
          <CButton color="secondary" onClick={handleClose} style={{ width: '40%' }}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleSave} style={{ width: '40%' }}>
            Save
          </CButton>
        </CModalFooter>
      </CModalBody>
    </CModal>
  )
}

export default MonitoringPatientFilterModal
