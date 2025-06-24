import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormCheck,
  CRow,
  CCol,
} from '@coreui/react-pro'
import React, { useState, useEffect } from 'react'
import Select from 'react-select'

import { getPractice } from 'src/service/admin'

import DateRangePicker from '../DateRangePicker'
const PracticeFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave }) => {
  const [practiceOptions, setPracticeOptions] = useState([])

  const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions(response.map((practice) => ({ label: practice.name, value: practice.id })))
  }

  useEffect(() => {
    if (isVisible) {
      fetchPractices()
    }
  }, [isVisible])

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
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm" backdrop="static">
      <CModalHeader></CModalHeader>
      <CModalBody>
        <CRow className="mb-3 d-flex justify-content-between">
          <CCol>
            <CModalTitle className="font-weight-bold">Filter</CModalTitle>
          </CCol>
          <CCol className="text-end">
            <span
              onClick={() => {
                onFilterChange({})
              }}
              style={{ cursor: 'pointer', color: '#5856d6' }}
            >
              Reset all
            </span>
          </CCol>
        </CRow>

        <CRow className="mb-3">
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Practice</span>}
              checked={filters.isPracticeChecked}
              onChange={() => handleCheckboxChange('isPracticeChecked')}
              style={{ borderColor: 'black' }}
            />
            <Select
              id="Practice"
              value={practiceOptions.find((option) => option.value === filters.practice) || null}
              options={practiceOptions}
              onChange={(selectedOption) => handleChange('practice', selectedOption?.value)}
              isDisabled={!filters.isPracticeChecked}
              placeholder="Select Practice"
              isSearchable
              className="mb-3 dark-dropdown-select"
              classNamePrefix="custom-select"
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
        </CRow>
        <CRow className="mb-3">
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

export default PracticeFilterModal
