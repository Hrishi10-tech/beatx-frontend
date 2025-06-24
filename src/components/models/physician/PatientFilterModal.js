import React from 'react'
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CRow,
  CCol,
  CModalTitle,
  CFormCheck,
} from '@coreui/react-pro'
import DateRangePicker from '../../DateRangePicker'
import Select from 'react-select'
import { studyStatusOptions, deviceStatusOptions } from 'src/utils/Utility'

const PatientFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave }) => {
  const handleChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value })
  }

  const handleCheckboxChange = (filterKey) => {
    onFilterChange({ ...filters, [filterKey]: !filters[filterKey] })
  }

  const handleSave = () => {
    onSave()
  }

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm">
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
          <CCol style={{ position: 'relative' }}>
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
                  menuList: (provided) => ({
                    ...provided,
                    maxHeight: '140px', // ~4 items * 40px each
                    overflowY: 'auto',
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
                menuList: (provided) => ({
                  ...provided,
                  maxHeight: '140px', // ~4 items * 40px each
                  overflowY: 'auto',
                }),
              }}
            />
          )}
        </CCol>

        <CModalFooter className="d-flex justify-content-center gap-2 mt-4">
          <CButton color="secondary" onClick={onClose} style={{ width: '40%' }}>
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

export default PatientFilterModal
