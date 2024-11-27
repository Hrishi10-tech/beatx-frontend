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
import { cilSearch, cilFilter, cilQrCode, cilPlus,cilPencil } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddDeviceModal from 'src/components/models/device/Device.Model.js'
import DeviceFilterModal from 'src/components/models/device/DeviceFilter.Model.js'
import AssignDeviceModal from 'src/components/models/device/AssignDevice.js'
import QrCodeModal from 'src/components/models/QrCode.js'
import { searchConfig } from '../../utils/tableFilter.js'

import deviceColumns from './_tableColums'
import CustomTable from '../smart-table/CustomTable.js'

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [refresh, setRefresh] = useState(Date.now())
  const [UserFiltermodalVisible, setUserFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const[DeviceIdToEdit,setDeviceIdToEdit]=useState(null)
  const[Qrcode,setQrCode]=useState(null)
  const[showAssignDeviceModal,setShowAssignDeviceModal]=useState(false)
  const[showQrCodeModel,setShowQrCodeModal]=useState(false)

  const handleSearch = (event) => {
    setSearchQuery(event.target.value)
  }
  const userRole = localStorage.getItem('role') 

  const deviceBadge = (status) => {
    switch (status) {
      case 'Assigned - active':
        return 'success'
      case 'Un-Assigned - In-active':
        return 'danger'
    }
  }

  const statusBadge = (status) => {
    switch (status) {
      case 'active':
        return 'success'
      case 'inactive':
        return 'danger'
    }
  }


  const handleAssignDevice = (deviceId) => {
    setDeviceIdToEdit(deviceId)  // Store userId to edit
    setShowAssignDeviceModal(true)   // Show the modal
  }

  const handleQrCode = (qrCode) => {
    setQrCode(qrCode)  // Store userId to edit
    setShowQrCodeModal(true)   // Show the modal
  }

  const scopedColumns = {
    deviceType: (item) => <td className="fw-bold">{item.deviceType}</td>,
    status: (item) => (
      <td className="fs-6">
        <CBadge textBgColor={deviceBadge(item.status)}>{item.status}</CBadge>
      </td>
    ),
    studyStatus:(item)=>(
      <td className="fs-6">
      <CBadge textBgColor={statusBadge(item.studyStatus)}>{item.studyStatus}</CBadge>
    </td>
    ),
    action: (item) => {
      return (
          <td>
                  <CIcon 
                    icon={cilPencil}
                    size="lg"
                    onClick={() => handleAssignDevice(item.id)}  // Pass only the userId
                    style={{ cursor: 'pointer' }}
                   />
          </td>
      );
    },
    qrCode: (item) => (
      <td>
      <CIcon 
        icon={cilQrCode}
        size="lg"
        onClick={() => handleQrCode(item.qrCode||'')}  // Pass only the userId
        style={{ cursor: 'pointer' }}
       />
</td>
    )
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

    // Handle when a new user is created
    const handleDeviceAssigned = () => {
      setRefresh(Date.now()); // Updating refresh with a unique timestamp
      // setUserModalVisible(false); // Close the modal after user is created
  };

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
             {/* {userRole === 'super_admin' && (
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 "
                style={{ width: '180px' }}
                onClick={() => setUserModalVisible(true)}
              >
                <CIcon icon={cilPlus} /> Assign
              </CButton>
            )} */}

            {/* Modal Component */}
            {
              userRole === 'device_admin' && (
                <AddDeviceModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)}  />
              )
            }
            {
              userRole === 'super_admin' && (
                <AssignDeviceModal
                isVisible={showAssignDeviceModal}
                onClose={() => setShowAssignDeviceModal(false)} // Function to close modal
                deviceId={DeviceIdToEdit}                  // Pass the userId to the modal
                onDeviceUpdated={handleDeviceAssigned}      // Optional: handle user update if needed
              />
        
              )
            }
            {/* Filter Modal */}
            <DeviceFilterModal
        isVisible={UserFiltermodalVisible}
        onClose={() => setUserFilterModalVisible(false)}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={applyFilters} // Pass onSave for applying filters
      />
      <QrCodeModal
      isVisible={showQrCodeModel}
      onClose={()=>setShowQrCodeModal(false)}
      value={Qrcode}
      />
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
