/* eslint-disable no-unused-vars */
import { cilSearch, cilFilter, cilQrCode } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import {
  CCard,
  CCardBody,
  CButton,
  CInputGroup,
  CInputGroupText,
  CFormInput,
} from '@coreui/react-pro'
import _ from 'lodash'
import React, { useState, useEffect } from 'react'

import PracticeDeviceFilterModal from 'src/components/models/PracticeDeviceFilter.js'
import QrCodeModal from 'src/components/models/QrCode.js'
import { getDevices } from 'src/service/practice.js'
import { renderStatusBadge, normalizeStatus } from 'src/utils/statusBadges.js'
import CustomTable from 'src/views/smart-table/CustomTable.js'

import deviceColumns from './_tableColumns'
import { searchConfig } from '../../../utils/tableFilter'

const Dashboard = () => {
  const [PracticeDeviceFiltermodalVisible, setPracticeDeviceFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [Qrcode, setQrCode] = useState(null)
  const [showQrCodeModel, setShowQrCodeModal] = useState(false)
  const [refresh, setRefresh] = useState(Date.now())
  const [filtersApplied, setFiltersApplied] = useState(false)
  const handleSearch = (event) => {
    const value = event.target.value
    setSearchQuery(value)

    // Dynamically update filters with searchName
    setFilters((prevFilters) => ({
      ...prevFilters,
      searchName: value.trim(), // Add the searchName field
    }))

    setRefresh(Date.now()) // Trigger table refresh if needed
  }
  const [filters, setFilters] = useState({}) // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}) // Temporary filters for the modal

  // import keys for fltering
  const keys = searchConfig?.DeviceAdmin

  const getValidFilters = (filters) => {
    const filterKeys = [
      { key: 'deviceType' },
      { key: 'manufactureDateRange', flag: 'isManufactureDateChecked' },
      { key: 'serviceDueDateRange', flag: 'isServiceDueDateChecked' },
      { key: 'createdDateRange', flag: 'isCreatedDateChecked' },
      { key: 'deviceStatus' }, // No flag
      { key: 'studyStatus' }, // No flag
    ]

    return filterKeys.reduce((appliedFilters, { key, flag }) => {
      if ((flag ? filters[flag] : true) && filters[key]) {
        appliedFilters[key] = filters[key]
        if (flag) appliedFilters[flag] = filters[flag] // Preserve the flag if it exists
      }
      return appliedFilters
    }, {})
  }

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters) // Track changes within modal
  }

  const applyFilters = () => {
    const appliedFilters = getValidFilters(tempFilters)
    setFilters(appliedFilters) // Apply filters to table
    setPracticeDeviceFilterModalVisible(false) // Close modal
  }

  const handleQrCode = (qrCode) => {
    setQrCode(qrCode) // Store userId to edit
    setShowQrCodeModal(true) // Show the modal
  }

  const scopedColumns = {
    physicainAssistantName: (item) => (
      <td className="fs-6 sticky-column">
        {item.physicainAssistantName && item.physicainAssistantName.trim() !== '-'
          ? _.startCase(item.physicainAssistantName.toLowerCase())
          : '-'}
      </td>
    ),
    physicianName: (item) => (
      <td className="fs-6 sticky-column">
        {item.physicianName && item.physicianName.trim() !== '-'
          ? _.startCase(item.physicianName.toLowerCase())
          : '-'}
      </td>
    ),
    device: (item) => <td className="fw-bold sticky-column">{item.device}</td>,
    serialNumber: (item) => <td className="sticky-column">{item.serialNumber}</td>,
    status: (item) => (
      <td className="fs-7">{renderStatusBadge(normalizeStatus(item.status), 'device')}</td>
    ),
    studyStatus: (item) => <td className="fs-8">{renderStatusBadge(item.studyStatus, 'study')}</td>,
    qrCode: (item) => (
      <td>
        <CIcon
          icon={cilQrCode}
          size="lg"
          onClick={() => handleQrCode(item.qrCode || '')} // Pass only the userId
          style={{ cursor: 'pointer' }}
        />
      </td>
    ),
  }
  useEffect(() => {
    const filteredKeys = [
      'deviceType',
      'manufactureDateRange',
      'serviceDueDateRange',
      'createdDateRange',
      'deviceStatus',
      'studyStatus',
    ]
    const hasFiltersApplied = filteredKeys.some((key) => filters[key])
    setFiltersApplied(hasFiltersApplied)
  }, [filters])

  return (
    <CCard className="rounded-content-card" style={{ height: '90vh', overflow: 'hidden' }}>
      <CCardBody className="d-flex flex-column" style={{ height: '90%', overflow: 'hidden' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          {/* Title */}
          <h4>Devices</h4>

          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search Device" value={searchQuery} onChange={handleSearch} />
            </CInputGroup>
            <CButton
              color="light"
              className="d-flex align-items-center gap-1 position-relative"
              onClick={() => {
                const appliedFilters = getValidFilters(filters)
                // Only set tempFilters if there are actual filters, else reset to empty
                setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {})
                setPracticeDeviceFilterModalVisible(true) // Open the modal
              }}
            >
              <CIcon icon={cilFilter} />
              {filtersApplied == true && (
                <span className="position-absolute top-0 end-0 filter-dot" />
              )}
              Filters
            </CButton>
          </div>
        </div>

        <QrCodeModal
          isVisible={showQrCodeModel}
          onClose={() => setShowQrCodeModal(false)}
          value={Qrcode}
        />

        {/* Table */}
        <CustomTable
          apiFunction={getDevices}
          columns={deviceColumns}
          searchQuery={searchQuery}
          apiQueryParams={filters}
          scopedColumns={scopedColumns}
          keys={keys}
          refresh={refresh}
          nonSortableColumns={['qrCode']}
          stickyColumns={[0, 1, 2, 3]}
        />

        {/* Filter Modal */}
        <PracticeDeviceFilterModal
          isVisible={PracticeDeviceFiltermodalVisible}
          onClose={() => {
            setTempFilters({})
            setPracticeDeviceFilterModalVisible(false)
          }}
          filters={tempFilters}
          onFilterChange={handleFilterChange}
          onSave={() => {
            applyFilters()
          }}
        />
      </CCardBody>
    </CCard>
  )
}

export default Dashboard
