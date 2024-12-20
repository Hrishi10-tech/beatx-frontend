import React, { useState } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CBadge,
  CFormCheck
} from '@coreui/react-pro'
import { getDevices ,deleteDevices} from 'src/service/device'
import { cilSearch, cilFilter, cilQrCode, cilPlus,cilPencil,cilTrash } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddDeviceModal from 'src/components/models/device/Device.Model.js'
import DeviceFilterModal from 'src/components/models/device/DeviceFilter.Model.js'
import AssignDeviceModal from 'src/components/models/device/AssignDevice.js'
import QrCodeModal from 'src/components/models/QrCode.js'
import { searchConfig } from '../../utils/tableFilter.js'
import DeleteModal from 'src/components/models/Delete.js'
import deviceColumns from './_tableColums'
import CustomTable from '../smart-table/CustomTable.js'
import useToast from 'src/utils/toast.js';

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [refresh, setRefresh] = useState(Date.now())
  const [UserFiltermodalVisible, setUserFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const[DeviceIdToEdit,setDeviceIdToEdit]=useState(null)
  const[Qrcode,setQrCode]=useState(null)
  const[showAssignDeviceModal,setShowAssignDeviceModal]=useState(false)
  const[showQrCodeModel,setShowQrCodeModal]=useState(false)
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const {showToast, renderToasts } = useToast();
  const handleSearch = (event) => {
    const value = event.target.value
    setSearchQuery(value)

    // Dynamically update filters with searchName
    setFilters((prevFilters) => ({
      ...prevFilters,
      searchName: value, // Add the searchName field
    }));

    setRefresh(!refresh); // Trigger table refresh if needed
  };
  const userRole = sessionStorage.getItem('role') 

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
  const toggleRowSelection = (itemId) => {
    setSelectedRows((prevSelected) => {
        const newSelected = new Set(prevSelected);
        if (newSelected.has(itemId)) {
            newSelected.delete(itemId);
        } else {
            newSelected.add(itemId);
        }
        return newSelected;
    })
  }
  const scopedColumns = {
    select: (item) => (
      <td>
          <CFormCheck
              checked={selectedRows.has(item.id)}
              onChange={() => toggleRowSelection(item.id)}
              onClick={(e) => e.stopPropagation()}
          />
      </td>
  ),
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
  
const handleDelete = () => {
  if (selectedRows.size === 0) {
    showToast('No rows selected for deletion.');
    return;
  }
  setDeleteModalVisible(true); // Open the modal
};

const confirmDelete = async () => {

  // Convert Set of selected IDs to an array
  const idsToDelete = Array.from(selectedRows);

  try {
    await deleteDevices(idsToDelete)
    showToast('Selected devices deleted successfully.');
    setRefresh(Date.now()); // Refresh the table
    setSelectedRows(new Set()); // Clear selected rows
  } catch (error) {
    console.error('Error deleting devices:', error);
    showToast('Failed to delete selected devices.');
  } finally {
    setDeleteModalVisible(false)
  }
}
const cancelDelete = () => {
  setDeleteModalVisible(false)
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
    <>
      {renderToasts()}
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
            {userRole === 'super_admin' && (
            <CButton color="light"  className="d-flex align-items-center gap-1" onClick={handleDelete}>
              <CIcon icon={cilTrash} /> Delete
            </CButton>
              )}
            <CButton
              color="light"
              className="d-flex align-items-center gap-1"
              onClick={() => {
                setTempFilters(filters); // Initialize tempFilters with current filters
                setUserFilterModalVisible(true); // Open the modal
              }}>
            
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
        onClose={() => {
          setTempFilters({})
          setUserFilterModalVisible(false)
          applyFilters({})
        }}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={() => {
          applyFilters(tempFilters); // Save and apply the selected filters
          setUserFilterModalVisible(false); // Close the modal after saving
        }}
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
              <DeleteModal
        isVisible={deleteModalVisible}
        onClose={cancelDelete}
        confirmDelete={confirmDelete}
        cancelDelete={cancelDelete}
        text='Are you sure you want to delete the selected devices?'
      />
      </CCardBody>
    </CCard>
    </>
  )
}

export default Dashboard
