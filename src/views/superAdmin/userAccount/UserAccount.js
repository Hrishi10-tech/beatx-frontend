import React, { useState } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput } from '@coreui/react-pro'
import CustomTable from 'src/views/smart-table/CustomTable.js'
import { getUsers } from 'src/service/admin.js'
import userColumns from './_tableColums'
import { cilSearch, cilFilter, cilTrash, cilPlus } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddUserModal from 'src/components/models/User.js'
import UserFilterModal from 'src/components/models/UserFilter.js'

const Dashboard = () => {
  const [UsermodalVisible, setUserModalVisible] = useState(false)
  const [UserFiltermodalVisible, setUserFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };
  const [filters, setFilters] = useState({}); // Active filters to send to CustomTable
  const [tempFilters, setTempFilters] = useState({}); // Temporary filters for the modal

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); // Track changes within modal
  }

  const applyFilters = () => {
    setFilters(tempFilters); // Apply filters to table
    setUserFilterModalVisible(false); // Close modal
  }

  return (
    <CCard className="rounded-content-card">
      <CCardBody>
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Title */}
          <h2>User Roles</h2>

          <div className="d-flex gap-2 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Search" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>
            <CButton color="light"  className="d-flex align-items-center gap-1">
              <CIcon icon={cilTrash} /> Delete
            </CButton>
            <CButton color="light" className="d-flex align-items-center gap-1" onClick={() => setUserFilterModalVisible(true)}>
              <CIcon icon={cilFilter} /> Filters
            </CButton>
            <CButton color="primary" className="d-flex align-items-center gap-1" onClick={() => setUserModalVisible(true)}>
        <CIcon icon={cilPlus} /> Create
      </CButton>

      {/* Modal Component */}
      <AddUserModal isVisible={UsermodalVisible} onClose={() => setUserModalVisible(false)} />
       {/* Filter Modal */}
       <UserFilterModal
        isVisible={UserFiltermodalVisible}
        onClose={() => setUserFilterModalVisible(false)}
        filters={tempFilters}
        onFilterChange={handleFilterChange}
        onSave={applyFilters} // Pass onSave for applying filters
      />

          </div>
        </div>
        {/* Table */}
        <CustomTable apiFunction={getUsers} columns={userColumns} searchQuery={searchQuery} apiQueryParams={filters}/>
      </CCardBody>
    </CCard>
  )
}

export default Dashboard
