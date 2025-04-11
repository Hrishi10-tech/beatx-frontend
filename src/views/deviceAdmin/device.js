import React, { useState,useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CBadge,
  CFormCheck,
} from '@coreui/react-pro'
import { getDevices, deleteDevices } from 'src/service/device'
import { cilSearch, cilFilter, cilQrCode, cilPlus, cilPencil, cilTrash } from '@coreui/icons'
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
import { QRCode } from "react-qrcode-logo";
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import Logo from "src/assets/images/Logo.png";

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [refresh, setRefresh] = useState(Date.now())
  const [UserFiltermodalVisible, setUserFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [DeviceIdToEdit, setDeviceIdToEdit] = useState(null)
  const [Qrcode, setQrCode] = useState(null)
  const [showAssignDeviceModal, setShowAssignDeviceModal] = useState(false)
  const [showQrCodeModel, setShowQrCodeModal] = useState(false)
  const [selectedRows, setSelectedRows] = useState(new Set())
  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const {showToast, renderToasts } = useToast();
  const [global,setGlobal]=useState(false)
  const[deviceSerialNumbers,setDeviceSerialNumbers]=useState([])
  const[serialNumbers,setSerialNumbers]=useState(new Map())
  const [filtersApplied, setFiltersApplied] = useState(false);
  const [enableSelectAll, setEnableSelectAll] = useState(false);
  const [serialNumbersToEdit,setSerialNumbersToEdit]=useState(null)
  const handleSelectionChange = (newSelectedIds, newSerialNumbers) => {
    setSelectedRows(newSelectedIds);
    setSerialNumbers(newSerialNumbers);
  };
  const handleSearch = (event) => {
    const value = event.target.value
    setSearchQuery(value)

    // Dynamically update filters with searchName
    setFilters((prevFilters) => ({
      ...prevFilters,
      searchName: value, // Add the searchName field
    }))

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
const handleAssignDevice =async (deviceIds,serialNumbers,isGlobal) => {
  const devices = Array.isArray(deviceIds) ? deviceIds : [deviceIds];
  const deviceSerialNumbers = Array.isArray(serialNumbers) ? serialNumbers : [serialNumbers];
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

  setGlobal(true); // Set global to true for bulk assignment
  setDeviceIdToEdit(devices); // Store device IDs to edit
  setSerialNumbersToEdit(deviceSerialNumbers)
} else {
  setGlobal(false); // Set global to false for single assignment
  setDeviceIdToEdit(devices); // Store a single device ID to edit
  setSerialNumbersToEdit(deviceSerialNumbers)
}

// Pass the serial numbers of the devices to the modal
setShowAssignDeviceModal(true); // Show the modal

// Reset the selected rows after the assignment is done
setSelectedRows(new Set()); // This will unselect all rows
};

  const handleQrCode = (qrCode) => {
    setQrCode(qrCode) // Store userId to edit
    setShowQrCodeModal(true) // Show the modal
  }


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
          onClick={() => handleQrCode(item.qrCode || '')} // Pass only the userId
          style={{ cursor: 'pointer' }}
        />
      </td>
    ),
  }
  
const handleDelete = async() => {

  if (selectedRows.size === 0) {
    showToast('No rows selected for deletion.','danger');
    return;
  }
  setDeleteModalVisible(true); // Open the modal
};

const confirmDelete = async () => {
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
  const downloadQrCodesAsPdf = async () => {
    if (selectedRows.size === 0) {
      showToast('No rows selected for QR code download.', 'danger');
      return;
    }
  
    // Show persistent downloading indicator
    const downloadToastId = showToast('Preparing QR codes for download...');
    
    try {
      // Fetch device data
      const ids = Array.from(selectedRows);
      const devicesData = await Promise.all(ids.map(async (id) => {
        const response = await getDevices({ currentPage: 1, itemsPerPage: 10 });
        return response.resData.find(d => d.id === id);
      }));
  
      const validDevices = devicesData.filter(item => item && item.qrCode);
      if (validDevices.length === 0) {
        showToast('No valid devices found.', 'danger');
        setSelectedRows(new Set()); // Clear selection
        return;
      }
  
      // Update status
      showToast('Generating PDF...');
  
      // PDF configuration
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm' });
      const pageWidth = 210;
      const pageHeight = 297;
      const qrCodesPerPage = 10;
      const qrCodesPerRow = 2;
      const margin = 15;
      const gapX = 15;
      const gapY = 10;
      const qrCodeSize = 40;
      const textGap = 10;
      const textHeight = 8;
  
      for (let page = 0; page < Math.ceil(validDevices.length / qrCodesPerPage); page++) {
        if (page > 0) pdf.addPage();
        
        const startIdx = page * qrCodesPerPage;
        const pageDevices = validDevices.slice(startIdx, startIdx + qrCodesPerPage);
        
        // Create off-screen container
        const tempDiv = document.createElement('div');
        tempDiv.style.position = 'absolute';
        tempDiv.style.left = '-9999px';
        tempDiv.style.width = `${pageWidth}mm`;
        tempDiv.style.height = `${pageHeight}mm`;
        tempDiv.style.backgroundColor = 'white';
        
        // Calculate positions
        const containerWidth = (pageWidth - 2 * margin - gapX) / qrCodesPerRow;
        const containerHeight = (pageHeight - 2 * margin - 4 * gapY) / 5;
        
        pageDevices.forEach((device, index) => {
          const row = Math.floor(index / qrCodesPerRow);
          const col = index % qrCodesPerRow;
          
          const qrContainer = document.createElement('div');
          qrContainer.style.position = 'absolute';
          qrContainer.style.left = `${margin + col * (containerWidth + gapX)}mm`;
          qrContainer.style.top = `${margin + row * (containerHeight + gapY)}mm`;
          qrContainer.style.width = `${containerWidth}mm`;
          qrContainer.style.height = `${containerHeight}mm`;
          qrContainer.style.display = 'flex';
          qrContainer.style.flexDirection = 'column';
          qrContainer.style.alignItems = 'center';
          qrContainer.style.justifyContent = 'flex-start';
          
          // QR code element
          const qrCodeContainer = document.createElement('div');
          qrCodeContainer.style.width = `${qrCodeSize}mm`;
          qrCodeContainer.style.height = `${qrCodeSize}mm`;
          qrCodeContainer.style.marginTop = `${(containerHeight - qrCodeSize - textHeight - textGap) / 2}mm`;
          
          // Render QR code
          const root = createRoot(qrCodeContainer);
          root.render(
            <QRCode
              value={device.qrCode}
              size={qrCodeSize * 3.78}
              logoImage={Logo}
              logoWidth={qrCodeSize * 0.15}
              logoHeight={qrCodeSize * 0.15}
              logoOpacity={1}
              removeQrCodeBehindLogo={true}
              ecLevel="H"
              quietZone={10}
              fgColor="#000000"
              bgColor="#FFFFFF"
              qrStyle="dots"
            />
          );
          
          qrContainer.appendChild(qrCodeContainer);
          
          // QR code value text
          const qrValueText = document.createElement('div');
          qrValueText.textContent = device.qrCode;
          qrValueText.style.marginTop = `${textGap}mm`;
          qrValueText.style.fontSize = '3mm';
          qrValueText.style.fontFamily = 'Arial, sans-serif';
          qrValueText.style.textAlign = 'center';
          qrValueText.style.width = `${qrCodeSize}mm`;
          qrValueText.style.wordBreak = 'break-word';
          
          qrContainer.appendChild(qrValueText);
          tempDiv.appendChild(qrContainer);
        });
        
        document.body.appendChild(tempDiv);
        
        // Update status
        showToast(`Processing page ${page + 1} of ${Math.ceil(validDevices.length / qrCodesPerPage)}...`);
        
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const canvas = await html2canvas(tempDiv, {
          scale: 2,
          backgroundColor: 'white',
          logging: false,
          useCORS: true,
          allowTaint: true
        });
        
        document.body.removeChild(tempDiv);
        
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageWidth, pageHeight);
      }
  
      // Finalize download
      pdf.save('device_qr_codes.pdf');
      showToast('Download complete!', 'success');
      setSelectedRows(new Set()); // Clear selection after successful download
  
    } catch (error) {
      console.error('Error generating QR code PDF:', error);
      showToast('Download failed!', 'danger');
      setSelectedRows(new Set()); // Clear selection even on failure
    }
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
           <div className="mb-3">
  {/* Desktop View */}
  <div className="d-none d-md-flex justify-content-between align-items-center">
    <h4 className="mb-0">Devices</h4>

    <div className="d-flex gap-2 align-items-center">
      <CInputGroup style={{ maxWidth: '250px' }}>
        <CInputGroupText>
          <CIcon icon={cilSearch} />
        </CInputGroupText>
        <CFormInput placeholder="Search Serial Number" value={searchQuery} onChange={handleSearch} maxLength={7} />
      </CInputGroup>

      <CButton color="light" className="d-flex align-items-center gap-1 text-nowrap" onClick={downloadQrCodesAsPdf}>
        <CIcon icon={cilQrCode} /> Save QR
      </CButton>

      {userRole === 'super_admin' && (
        <CButton color="light" className="d-flex align-items-center gap-1" onClick={handleDelete}>
          <CIcon icon={cilTrash} /> Delete
        </CButton>
      )}

      <CButton
        color="light"
        className="d-flex align-items-center gap-1 position-relative"
        onClick={() => {
          const appliedFilters = getValidFilters(filters);
          setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
          setUserFilterModalVisible(true);
        }}
      >
        <CIcon icon={cilFilter} />
        {filtersApplied && <span className="position-absolute top-0 end-0 filter-dot" />}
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
          onClick={() => handleAssignDevice(Array.from(selectedRows), Array.from(serialNumbers), true)}
        >
          <CIcon icon={cilPlus} /> Assign
        </CButton>
      )}

      {renderToasts}
    </div>
  </div>

  {/* Mobile View */}
  <div className="d-flex d-md-none flex-column gap-2 mobile-sm">
    {/* Row 1: Title + Search */}
    <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
      <h5 className="mb-0">Devices</h5>
      <div className="flex-grow-1">
        <CInputGroup>
          <CInputGroupText>
            <CIcon icon={cilSearch} />
          </CInputGroupText>
          <CFormInput placeholder="Search Serial Number" value={searchQuery} onChange={handleSearch} maxLength={7} />
        </CInputGroup>
      </div>
    </div>

    {/* Row 2: Buttons */}
    <div className="d-flex flex-wrap gap-2 justify-content-start">
      <CButton color="light" className="d-flex align-items-center gap-1 text-nowrap" onClick={downloadQrCodesAsPdf}>
        <CIcon icon={cilQrCode} /> Save QR
      </CButton>

      {userRole === 'super_admin' && (
        <CButton color="light" className="d-flex align-items-center gap-1" onClick={handleDelete}>
          <CIcon icon={cilTrash} /> Delete
        </CButton>
      )}

      <CButton
        color="light"
        className="d-flex align-items-center gap-1 position-relative"
        onClick={() => {
          const appliedFilters = getValidFilters(filters);
          setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {});
          setUserFilterModalVisible(true);
        }}
      >
        <CIcon icon={cilFilter} />
        {filtersApplied && <span className="position-absolute top-0 end-0 filter-dot" />}
        Filters
      </CButton>

      {userRole === 'device_admin' && (
        <CButton
          color="primary"
          className="d-flex align-items-center justify-content-center gap-1 text-white"
          onClick={() => setUserModalVisible(true)}
        >
          <CIcon icon={cilPlus} /> Add New Device
        </CButton>
      )}

      {userRole === 'super_admin' && (
        <CButton
          color="primary"
          className="d-flex align-items-center justify-content-center gap-1 text-white"
          onClick={() => handleAssignDevice(Array.from(selectedRows), Array.from(serialNumbers), true)}
        >
          <CIcon icon={cilPlus} /> Assign
        </CButton>
      )}
    </div>
  </div>

  {/* Modals */}
  {userRole === 'device_admin' && (
    <AddDeviceModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)} onDeviceCreated={handleDeviceCreated} />
  )}
  {userRole === 'super_admin' && (
    <AssignDeviceModal
      isVisible={showAssignDeviceModal}
      onClose={() => setShowAssignDeviceModal(false)}
      deviceId={DeviceIdToEdit}
      onDeviceUpdated={handleDeviceAssigned}
      global={global}
      deviceSerialNumbers={serialNumbersToEdit}
    />
  )}
  <DeviceFilterModal
    isVisible={UserFiltermodalVisible}
    onClose={() => {
      setTempFilters({});
      setUserFilterModalVisible(false);
    }}
    filters={tempFilters}
    onFilterChange={handleFilterChange}
    onSave={applyFilters}
  />
  <QrCodeModal isVisible={showQrCodeModel} onClose={() => setShowQrCodeModal(false)} value={Qrcode} />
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
          enableSelectAll={true}
          nonSortableColumns={['select','qrCode','action']}
          selectedIds={selectedRows}
        serialNumbers={serialNumbers}
        onSelectionChange={handleSelectionChange}
        tableName={'device'}
        />
              <DeleteModal
        isVisible={deleteModalVisible}
        onClose={cancelDelete}
        confirmDelete={confirmDelete}
        cancelDelete={cancelDelete}
        text={`Are you sure you want to delete the selected devices: ${Array.from(serialNumbers.values()).join(', ')}?`}
      />
      </CCardBody>
    </CCard>
    </>
  )
}

export default Dashboard
