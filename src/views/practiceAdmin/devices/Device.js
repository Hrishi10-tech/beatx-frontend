import React, { useState } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput,CBadge} from '@coreui/react-pro'
import CustomTable from 'src/views/smart-table/CustomTable.js'
import { getDevices } from 'src/service/practice.js'
import deviceColumns from './_tableColumns'
import { cilSearch, cilFilter,cilQrCode } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import PracticeDeviceFilterModal from 'src/components/models/PracticeDeviceFilter.js'
import useToast from 'src/utils/toast.js';
import { searchConfig } from '../../../utils/tableFilter'
import QrCodeModal from 'src/components/models/QrCode.js'
import _ from 'lodash';

const Dashboard = () => {
  const [PracticeDeviceFiltermodalVisible, setPracticeDeviceFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const {showToast, renderToasts } = useToast();
  const[Qrcode,setQrCode]=useState(null)
  const[showQrCodeModel,setShowQrCodeModal]=useState(false)
  const [refresh, setRefresh] = useState(Date.now());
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
  const [filters, setFilters] = useState({}); // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}); // Temporary filters for the modal

// import keys for fltering
  const keys=searchConfig?.DeviceAdmin;
 
  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    setFilters(tempFilters); // Apply filters to table
    setPracticeDeviceFilterModalVisible(false); // Close modal
  }

  const deviceBadge = (status) => {
    switch (status) {
      case 'Assigned - Active':
        return 'success'
        case 'Assigned':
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

  const handleQrCode = (qrCode) => {
    setQrCode(qrCode)  // Store userId to edit
    setShowQrCodeModal(true)   // Show the modal
  }

const scopedColumns={
    physicainAssistantName: (item) => (
      <td className="fs-6">
        {_.startCase(item.physicainAssistantName.toLowerCase())}
      </td>
    ),
    physicianName: (item) => (
      <td className="fs-6">
        {_.startCase(item.physicianName.toLowerCase())}
      </td>
    ),
    device: (item) => <td className="fw-bold">{item.device}</td>,
    status: (item) => (
        <td className="fs-6">
          <CBadge  className="fw-normal" textBgColor={deviceBadge(item.status)}>{item.status}</CBadge>
        </td>
      ),
      studyStatus:(item)=>(
        <td className="fs-6">
        <CBadge className="fw-normal"  textBgColor={statusBadge(item.studyStatus)}>{item.studyStatus}</CBadge>
      </td>
      ),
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

  return (
  <CCard className="rounded-content-card" style={{ height: '90vh', overflow: 'hidden' }}>
               <CCardBody className="d-flex flex-column" style={{ height: '90%', overflow: 'hidden' }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
          {/* Title */}
          <h2>Devices</h2>
    
          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search Device" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>
            <CButton color="light" className="d-flex align-items-center gap-1"  onClick={() => {
                setTempFilters({}); // Initialize tempFilters with current filters
                setPracticeDeviceFilterModalVisible(true); // Open the modal
              }}>
              <CIcon icon={cilFilter} /> Filters
            </CButton>
      {renderToasts()}
          </div>
        </div>

        <QrCodeModal
      isVisible={showQrCodeModel}
      onClose={()=>setShowQrCodeModal(false)}
      value={Qrcode}
      />

        {/* Table */}
        <CustomTable apiFunction={getDevices} columns={deviceColumns} searchQuery={searchQuery} apiQueryParams={filters}  scopedColumns={scopedColumns}  keys={keys} refresh={refresh}  nonSortableColumns={['qrCode']} />

       {/* Filter Modal */}
       <PracticeDeviceFilterModal
        isVisible={PracticeDeviceFiltermodalVisible}
        onClose={() => {
          setTempFilters({})
          setPracticeDeviceFilterModalVisible(false)
          applyFilters({})
        }}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={() => {
          applyFilters(tempFilters); // Save and apply the selected filters
          setPracticeDeviceFilterModalVisible(false); // Close the modal after saving
        }}
      />  

      </CCardBody>
    </CCard>
  )
}

export default Dashboard
