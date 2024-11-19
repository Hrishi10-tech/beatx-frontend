import React, { useState } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CBadge,
} from '@coreui/react-pro'
import { getDevices } from 'src/service/device'
import { cilSearch, cilFilter, cilTrash, cilPlus } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddDeviceModal from 'src/components/models/device/Device.Model.js'
import UserFilterModal from 'src/components/models/device/DeviceFilter.Model.js'
import { searchConfig } from '../../utils/TableFilter.js'

import deviceColumns from './_tableColums'
import CustomTable from '../smart-table/CustomTable.js'
import AssignedDeviceModal from '../../components/models/device/AssignedDevice.Model.js'

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [refresh, setRefresh] = useState(Date.now())
  const [UserFiltermodalVisible, setUserFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const handleSearch = (event) => {
    setSearchQuery(event.target.value)
  }
  const userRole = localStorage.getItem('role') 

  const bedge = (status) => {
    switch (status) {
      case 'Assigned - active':
        return 'success'
      case 'Un-Assigned - In-active':
        return 'danger'
    }
  }

  const scopedColumns = {
    DeviceType: (item) => <td className="fw-bold">{item.DeviceType?.name || 'N/A'}</td>,
    status: (item) => (
      <td className="fs-6">
        <CBadge textBgColor={bedge(item.status)}>{item.status}</CBadge>
      </td>
    ),
  }
  const [filters, setFilters] = useState({})
  const [tempFilters, setTempFilters] = useState({})
  // import keys for fltering
  const keys = searchConfig?.DeviceAdmin

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters)
  }

  const applyFilters = () => {
    setFilters(tempFilters) // Apply filters to table
    setUserFilterModalVisible(false) // Close modal
  }

  return (
    <CCard className="rounded-content-card">
      <CCardBody>
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Title */}
          <h2>Devices</h2>

          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search" value={searchQuery} onChange={handleSearch} />
            </CInputGroup>

            <CButton
              color="light"
              className="d-flex align-items-center gap-1"
              onClick={() => setUserFilterModalVisible(true)}
            >
              <CIcon icon={cilFilter} /> Filters
            </CButton>
            {userRole === 'device_admin' && (
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 "
                style={{ width: '180px' }}
                onClick={() => setUserModalVisible(true)}
              >
                <CIcon icon={cilPlus} /> Add New Device
              </CButton>
            )}
             {userRole === 'super_admin' && (
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 "
                style={{ width: '180px' }}
                onClick={() => setUserModalVisible(true)}
              >
                <CIcon icon={cilPlus} /> Assign
              </CButton>
            )}

            {/* Modal Component */}
            {
              userRole === 'device_admin' && (
                <AddDeviceModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)}  />
              )
            }
            {
              userRole === 'super_admin' && (
                <AssignedDeviceModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)}  />
              )
            }
            {/* Filter Modal */}
            {/* <UserFilterModal
        isVisible={UserFiltermodalVisible}
        onClose={() => setUserFilterModalVisible(false)}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={applyFilters} // Pass onSave for applying filters
      /> */}
          </div>
        </div>
        {/* Table */}
        <CustomTable
          apiFunction={getDevices}
          columns={deviceColumns}
          searchQuery={searchQuery}
          apiQueryParams={filters}
          refresh={refresh}
          scopedColumns={scopedColumns}
          keys={keys}
        />
      </CCardBody>
    </CCard>
  )
}

export default Dashboard
