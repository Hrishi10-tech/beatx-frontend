import React, { useState } from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton, CForm, CFormInput, CFormSelect, CRow, CCol } from '@coreui/react-pro'
import { cilPlus } from '@coreui/icons'
import CIcon from '@coreui/icons-react'

const AddUserModal = ({ isVisible, onClose }) => {
  const [userType, setUserType] = useState('')

  const handleUserTypeChange = (e) => {
    setUserType(e.target.value)
  }

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="md">
      <CModalHeader className="border-0">
        <h5 className="modal-title">Add New User</h5>
      </CModalHeader>
      <CModalBody>
        <CForm>
          {/* User Type Field */}
          <CRow className="mb-3">
            <CCol>
              <CFormSelect label="User Type" required onChange={handleUserTypeChange}>
                <option>Select one</option>
                <option value="Practice Admin">Practice Admin</option>
                <option value="Device Admin">Device Admin</option>
                <option value="Physician">Physician</option>
                <option value="Physician Assistant">Physician Assistant</option>
                <option value="Technician">Technician</option>
              </CFormSelect>
            </CCol>
          </CRow>

          {/* Conditionally Render Practice and Practice Locations */}
          {(userType === 'Practice Admin' || userType === 'Physician' || userType === 'Device Admin' || userType === 'Physician Assistant') && (
            <>
              <CRow className="mb-3">
                <CCol>
                  <CFormSelect label="Practice" required>
                    <option>Practice</option>
                    <option value="practice1">Practice 1</option>
                    <option value="practice2">Practice 2</option>
                  </CFormSelect>
                </CCol>
                   {/* Centered and Rounded Button */}
                <CCol xs="auto" className="d-flex align-items-end justify-content-center">
                  <CButton
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{ width: '40px', height: '40px', border: '2px solid black', }}
                >
                 <CIcon icon={cilPlus} />
                 </CButton>
                </CCol>
                <CCol>
                  <CFormSelect label="Practice Locations" required>
                    <option>Practice Locations</option>
                    <option value="location1">Location 1</option>
                    <option value="location2">Location 2</option>
                  </CFormSelect>
                </CCol>
              </CRow>
            </>
          )}

           {(userType === 'Technician') && (
            <>
              <CRow className="mb-3">
                <CCol>
                  <CFormSelect label="Monitoring Center" required>
                    <option>Monitoring Center</option>
                    <option value="practice1">Practice 1</option>
                    <option value="practice2">Practice 2</option>
                  </CFormSelect>
                </CCol>
                   {/* Centered and Rounded Button */}
                <CCol xs="auto" className="d-flex align-items-end justify-content-center">
                  <CButton
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{ width: '40px', height: '40px', border: '2px solid black', }}
                >
                 <CIcon icon={cilPlus} />
                 </CButton>
                </CCol>
                <CCol>
                  <CFormSelect label="Monitoring Center Location" required>
                    <option>Monitoring Center Location</option>
                    <option value="location1">Location 1</option>
                    <option value="location2">Location 2</option>
                  </CFormSelect>
                </CCol>
              </CRow>
            </>
          )}

          {/* First and Last Name */}
          <CRow className="mb-3">
            <CCol>
              <CFormInput label="First Name" required />
            </CCol>
            <CCol>
              <CFormInput label="Last Name" required />
            </CCol>
          </CRow>

          {/* Contact Number and Email ID */}
          <CRow className="mb-3">
            <CCol>
              <CFormInput label="Contact Number" placeholder="+91" required />
            </CCol>
            <CCol>
              <CFormInput label="Email ID" type="email" required />
            </CCol>
          </CRow>

          {/* Username and Password */}
          <CRow className="mb-3">
            <CCol>
              <CFormInput label="User Name" required />
            </CCol>
            <CCol>
              <CFormInput label="Password" type="password" required />
            </CCol>
          </CRow>
        </CForm>
      </CModalBody>
      <CModalFooter className="d-flex justify-content-between">
        <CButton color="white" style={{ width: '150px', border: '1px solid black' }} onClick={onClose}>
          Cancel
        </CButton>
        <CButton color="primary" style={{ width: '150px' }} onClick={() => { /* Add logic for form submission */ }}>
          Confirm
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

export default AddUserModal
