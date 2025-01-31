import React, { useState,useEffect } from 'react'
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
import _ from 'lodash';
import {renderStatusBadge,normalizeStatus } from 'src/utils/statusBadges.js';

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
  const [global,setGlobal]=useState(false)
  const[deviceSerialNumbers,setDeviceSerialNumbers]=useState([])
  const [filtersApplied, setFiltersApplied] = useState(false);
  const handleSearch = (event) => {
    const value = event.target.value
    setSearchQuery(value)

    // Dynamically update filters with searchName
    setFilters((prevFilters) => ({
      ...prevFilters,
      searchName: value, // Add the searchName field
    }));

    setRefresh(Date.now());// Trigger table refresh if needed
  };
  const userRole = sessionStorage.getItem('role') 



  const handleDeviceCreated = () => {
    setRefresh(Date.now()); 
}

const getValidFilters = (filters) => {
  const filterKeys = [
    { key: 'deviceType', flag: 'isDeviceTypeChecked' },
    { key: 'manufactureDateRange', flag: 'isManufactureDateChecked' },
    { key: 'createdDateRange', flag: 'isCreatedDateChecked' },
    { key: 'servicedueDateRange', flag: 'servicedueDateChecked' },
    { key: 'deviceStatus', flag: 'deviceStatusChecked' },
    {key:'studyStatus',flag:'studyStatusChecked'}
  ];

  return filterKeys.reduce((appliedFilters, { key, flag }) => {
    if (filters[flag] && filters[key]) {
      appliedFilters[key] = filters[key];
      appliedFilters[flag] = filters[flag];
    }
    return appliedFilters;
  }, {});
};

 // Function to handle device assignment
const handleAssignDevice =async (deviceIds,isGlobal) => {
  const devices = Array.isArray(deviceIds) ? deviceIds : [deviceIds];
  // Assuming you have the necessary filters and parameters
  const filters = {
    currentPage: 1, // Example page
    itemsPerPage: 10, // Example items per page
    deviceType: '', // Replace with actual device type
    manufactureDateRange: null, // Example date range
    studyStatus: '', // Example status
    deviceStatus: '', // Example status
    createdDateRange: null, // Example date range
    servicedueDateRange: null, // Example date range
    deviceId: null, // Passing deviceId here (assuming this is an array of device IDs)
    searchName: '' // Example search name
  };

  // Fetch the devices with all parameters
  const devicesData = await Promise.all(devices.map(async (id) => {
    const device = await getDevices(filters); // Pass all the parameters
    return device.resData.find(d => d.id === id);  // Find the device by id in the response
  }));  

 if(isGlobal){
  if (selectedRows.size === 0) {
    showToast('No rows selected for Device Assign.','danger');
    return;
  }
  // Filter invalid devices
  const invalidDevices = devicesData.filter((item) => {
    if (item) {
      // Replace "-" with an empty value (null or empty string)
      const practice = item.practice === "-" ? null : item.practice;
      const monitoringCenter = item.monitoringCenter === "-" ? null : item.monitoringCenter;

      if (practice || monitoringCenter) {
        return true; // This device is invalid
      }
    }
    return false; // This device is valid
  });

if (invalidDevices.length > 0) {
    showToast('Devices with Practice or Monitoring Center data cannot be assigned.','danger');
    return;
}
 }

// Extract the serial numbers of devices that are going to be edited
let deviceSerialNumber = [];

if (isGlobal) {
 // For bulk assignment, extract serial numbers from all devices
 devicesData.forEach(item => {
  if (item) {
    deviceSerialNumber.push(item.serialNumber); // Add serial number to the array
  }
});
  setGlobal(true); // Set global to true for bulk assignment
  setDeviceIdToEdit(devices); // Store device IDs to edit
} else {
  devicesData.forEach(item => {
    if (item) {
      deviceSerialNumber.push(item.serialNumber); // Add serial number to the array
    }
  });
  setGlobal(false); // Set global to false for single assignment
  setDeviceIdToEdit(devices); // Store a single device ID to edit
}

// Pass the serial numbers of the devices to the modal
setShowAssignDeviceModal(true); // Show the modal
setDeviceSerialNumbers(deviceSerialNumber); // Set serial numbers for the modal

// Reset the selected rows after the assignment is done
setSelectedRows(new Set()); // This will unselect all rows
};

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

  // const normalizeStatus = (status) => {
  //   if (status === "Assigned - Active" || status === "Assigned") {
  //     return "Assigned";
  //   }
  //   if (status === "Un-Assigned - In-active") {
  //     return "UnAssigned";
  //   }
  //   return status; // Return the original status if it doesn't match any condition
  // };

  const scopedColumns = {
    practice: (item) => (
       <td className="fs-6">
         {item.practice && item.practice.trim() !== '-' 
           ? _.startCase(item.practice.toLowerCase()) 
           : '-'}
       </td>
      ),
      monitoringCenter: (item) => (
        <td className="fs-6">
          {item.monitoringCenter && item.monitoringCenter.trim() !== '-' 
            ? _.startCase(item.monitoringCenter.toLowerCase()) 
            : '-'}
        </td>
      ),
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
      <td className="fs-6 ">
       {renderStatusBadge(normalizeStatus(item.status), "device")}
      </td>
    ),    
    studyStatus:(item)=>(
      <td className="fs-6">
      {renderStatusBadge(item.studyStatus, "study")}
    </td>
    ),
    action: (item) => {
      return (
          <td>
                  <CIcon 
                    icon={cilPencil}
                    size="lg"
                    onClick={() => handleAssignDevice(item.id,false)}  // Pass only the userId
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
  
const handleDelete = async() => {
  let deviceSerialNumber = [];
  // Convert Set of selected IDs to an array
  const idsToDelete = Array.from(selectedRows);
  const filters = {
    currentPage: 1, 
    itemsPerPage: 10, 
    deviceType: '', 
    manufactureDateRange: null, 
    studyStatus: '', 
    deviceStatus: '', 
    createdDateRange: null, 
    servicedueDateRange: null, 
    searchName: ''
  };

  // Fetch the devices with all parameters
  const devicesData = await Promise.all(idsToDelete.map(async (id) => {
    const device = await getDevices(filters); 
    return device.resData.find(d => d.id === id);  // Find the device by id in the response
  }));  
  devicesData.forEach(item => {
    if (item) {
      deviceSerialNumber.push(item.serialNumber); // Add serial number to the array
    }
  });
  setDeviceSerialNumbers(deviceSerialNumber); // Set serial numbers for the modal

  if (selectedRows.size === 0) {
    showToast('No rows selected for deletion.','danger');
    return;
  }
  setDeleteModalVisible(true); // Open the modal
};

const confirmDelete = async () => {
let deviceSerialNumber
  // Convert Set of selected IDs to an array
  const idsToDelete = Array.from(selectedRows);
  // Assuming you have the necessary filters and parameters
 
  try {
    await deleteDevices(idsToDelete)
    showToast('Selected devices deleted successfully.','success');
    setRefresh(Date.now()); // Refresh the table
    setSelectedRows(new Set()); // Clear selected rows
  } catch (error) {
    console.error('Error deleting devices:', error);
    showToast('Failed to delete selected devices.','danger');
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
    const appliedFilters = getValidFilters(tempFilters);
    setFilters(appliedFilters) // Apply filters to table
    setUserFilterModalVisible(false) // Close modal
  }

    // Handle when a new user is created
    const handleDeviceAssigned = () => {
      setRefresh(Date.now()); // Updating refresh with a unique timestamp
      // setUserModalVisible(false); // Close the modal after user is created
  };
useEffect(() => {
  const filteredKeys = ['deviceType', 'manufactureDateRange', 'createdDateRange','servicedueDateRange','studyStatus','deviceStatus'];
  const hasFiltersApplied = filteredKeys.some(key => filters[key]); 
  setFiltersApplied(hasFiltersApplied);
}, [filters]);

  return (
    <>
      {renderToasts}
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
              <CFormInput placeholder="Search Serial Number" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>
            {userRole === 'super_admin' && (
            <CButton color="light"  className="d-flex align-items-center gap-1" onClick={handleDelete}>
              <CIcon icon={cilTrash} /> Delete
            </CButton>
              )}
            <CButton
              color="light"
              className="d-flex align-items-center gap-1 position-relative"
              onClick={() => {
                const appliedFilters = getValidFilters(filters);
                // Only set tempFilters if there are actual filters, else reset to empty
                setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
                setUserFilterModalVisible(true); // Open the modal
              }}>
            
              <CIcon icon={cilFilter} /> 
              {filtersApplied==true && ( 
        <span 
          className="position-absolute top-0 end-0 filter-dot" />
      )}
              Filters
            </CButton>
            {userRole === 'device_admin' && (
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 text-white"
                style={{ width: '180px' }}
                onClick={() => setUserModalVisible(true)}
              >
                <CIcon icon={cilPlus} /> Add New Device
              </CButton>
            )}
             {userRole === 'super_admin' && (
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 text-white"
                // style={{ width: '180px' }}
                onClick={() => handleAssignDevice(Array.from(selectedRows),true)} // Pass selected rows as an array
              >
                <CIcon icon={cilPlus} /> Assign
              </CButton>
            )}

            {/* Modal Component */}
            {
              userRole === 'device_admin' && (
                <AddDeviceModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)} onDeviceCreated={handleDeviceCreated} />
              )
            }
            {
              userRole === 'super_admin' && (
                <AssignDeviceModal
                isVisible={showAssignDeviceModal}
                onClose={() => setShowAssignDeviceModal(false)} // Function to close modal
                deviceId={DeviceIdToEdit}                  // Pass the userId to the modal
                onDeviceUpdated={handleDeviceAssigned}      // Optional: handle user update if needed
                global={global}
                deviceSerialNumbers={deviceSerialNumbers}
              />
        
              )
            }
            {/* Filter Modal */}
            <DeviceFilterModal
        isVisible={UserFiltermodalVisible}
        onClose={() => {
          setTempFilters({})
          setUserFilterModalVisible(false)
        }}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={() => {
          applyFilters()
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
          nonSortableColumns={['select','qrCode','action']}
        />
              <DeleteModal
        isVisible={deleteModalVisible}
        onClose={cancelDelete}
        confirmDelete={confirmDelete}
        cancelDelete={cancelDelete}
        text={`Are you sure you want to delete the selected devices: ${deviceSerialNumbers.join(', ')}?`}
      />
      </CCardBody>
    </CCard>
    </>
  )
}

export default Dashboard
