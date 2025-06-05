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

const MonitoringPatientFilterModal = ({ isVisible, onClose, filters, onFilterChange, onSave, }) => {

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

    useEffect(() => {
        const fetchDeviceType = async () => {
        const res = await getDeviceType()
        setDeviceType(res?.data)
        }
        fetchDeviceType()
    }, [])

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

        {/* <CRow className="mb-3">
            <CCol>
                <CFormCheck
                    label={<span className="font-weight-bold">Days Prescribed</span>}
                    checked={filters.isDaysPrescribedChecked}
                    onChange={() => handleCheckboxChange('isDaysPrescribedChecked')}
                    style={{ borderColor: 'black' }}
                />
                <CRow className="mb-3">
                    <CCol style={{ position: 'relative' }}>
                    <CFormSelect
                        aria-label="Device Type"
                        value={filters.deviceType}
                        onChange={(e) => handleChange('deviceType', e.target.value)}
                        disabled={!filters.isDaysPrescribedChecked}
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
        </CRow> */}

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

export default MonitoringPatientFilterModal
