import React, { useState, useEffect } from 'react'
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CForm,
  CFormInput,
  CRow,
  CCol,
  CFormLabel,
} from '@coreui/react-pro'
import { editUsers, getUsers } from 'src/service/admin.js'
import useToast from 'src/utils/toast.js'
import EditModel from 'src/components/models/Edit.js'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import { isValidName, isValidMobileNumber, isValidEmail } from 'src/utils/verifiers.js'

const EditUserModal = ({ isVisible, onClose, userId, onUserUpdated }) => {
  const { showToast, renderToasts } = useToast()
  const initialFormData = {
    username: '',
    password: '',
    firstname: '',
    lastname: '',
    phone: '',
    contactEmail: '',
    countryCode: '',
    dialCode: '+91',
    role: '',
    practice: '',
    practiceLocation: '',
    monitoringCenter: '',
    monitoringCenterLocation: '',
  }
  const [formData, setFormData] = useState(initialFormData)
  const [originalData, setOriginalData] = useState(initialFormData)
  const [isModalVisible, setIsModalVisible] = useState(false)

  const fetchUserData = async () => {
    const response = await getUsers({ userId })
    const fetchedData = {
      ...formData,
      id: response.resData[0].id || null,
      role: response.resData[0].role || '',
      username: response.resData[0].username || '',
      firstname: response.resData[0].firstname || '',
      lastname: response.resData[0].lastname || '',
      phone: response.resData[0].phone || '',
      contactEmail: response.resData[0].contactEmail || '',
      practice: response.resData[0].practice || '',
      practiceLocation: response.resData[0].practiceLocation || '',
      monitoringCenter: response.resData[0].monitoringCenter || '',
      monitoringCenterLocation: response.resData[0].monitoringCenterLocation || '',
    }
    setFormData(fetchedData)
    setOriginalData(fetchedData)
  }

  useEffect(() => {
    if (userId) fetchUserData()
  }, [userId])

  const handleInputChange = (e) => {
    const { name, value } = e.target

    if (name === 'contactEmail') {
      setFormData((prevFormData) => {
        const updatedData = {
          ...prevFormData,
          contactEmail: value, // Update email
          username: value, // Sync username with email
        }
        return updatedData
      })
    } else {
      setFormData((prevFormData) => {
        const updatedData = {
          ...prevFormData,
          [name]: value, // Update the changed field
        }
        return updatedData
      })
    }
  }

  const cleanFormData = (data) => {
    return Object.fromEntries(
      Object.entries(data)
        .filter(([, value]) => value !== '' && value !== null)
        .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]), // Trim white spaces for string values
    )
  }

  const snakeToTitleCase = (str) => {
    return str
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase())
  }
  const validateFields = () => {
    const requiredFields = [
      { field: 'username', displayName: 'User Name' },
      { field: 'firstname', displayName: 'First Name' },
      { field: 'lastname', displayName: 'Last Name' },
      { field: 'phone', displayName: 'Phone' },
      { field: 'contactEmail', displayName: 'Contact Email' },
    ]
    for (const { field, displayName } of requiredFields) {
      const fieldValue = formData[field]

      // If field is empty (string or undefined/null), show required error
      if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
        showToast(`${displayName} is required.`, 'danger')
        return false
      }
    }

    if (!isValidName(formData.firstname)) {
      showToast('First Name must contain only alphabetic characters', 'danger')
      return false
    }

    if (formData.firstname.length > 25) {
      showToast('First Name must not exceed 25 characters', 'danger')
      return false
    }

    if (!isValidName(formData.lastname)) {
      showToast('Last Name must contain only alphabetic characters', 'danger')
      return false
    }

    if (formData.lastname.length > 25) {
      showToast('Last Name must not exceed 25 characters', 'danger')
      return false
    }

    if (!isValidMobileNumber(formData.phone)) {
      showToast('Please enter a valid phone number.', 'danger')
      return false
    }

    if (!isValidEmail(formData.contactEmail)) {
      showToast('Please enter a valid Email.', 'danger')
      return false
    }

    if (!isValidEmail(formData.username)) {
      showToast('Please enter a valid User name.', 'danger')
      return false
    }

    return true
  }
  const handleSubmit = async () => {
    if (!validateFields()) return
    if (JSON.stringify(formData) === JSON.stringify(originalData)) {
      showToast('No data has been edited', 'danger') // Display warning toast
      return
    }
    // Open confirmation modal
    setIsModalVisible(true)
  }

  const confirmEdit = async () => {
    if (!validateFields()) return

    try {
      const cleanedData = cleanFormData(formData)
      await editUsers(cleanedData)
      showToast('User updated successfully', 'success')
      onUserUpdated()
      onClose()
      setFormData(cleanedData)
      setIsModalVisible(false)
    } catch (error) {
      if (error.response && error.response.data) {
        const errorData = error.response.data

        if (Array.isArray(errorData.message)) {
          // Handle validation errors
          errorData.message.forEach((err) => {
            showToast(err.message, 'danger')
          })
        } else {
          // Handle general error messages
          showToast(errorData.message || 'An error occurred', 'danger')
        }
      } else {
        // Network or unexpected errors
        showToast('An unexpected error occurred', 'danger')
      }
    }
  }

  const cancelEdit = () => {
    setIsModalVisible(false) // Close modal on cancel
    // setFormData(initialFormData);
  }

  return (
    <>
      {renderToasts}
      <CModal
        visible={isVisible}
        onClose={onClose}
        alignment="center"
        backdrop="static"
        className={isModalVisible ? 'dimmed-modal' : ''}
      >
        <CModalHeader className="border-0">
          <h5 className="modal-title">Edit User</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="mb-3">
              <CCol>
                <CFormLabel>
                  User Type<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={snakeToTitleCase(formData.role)}
                  name="username"
                  onChange={handleInputChange}
                  disabled
                />
              </CCol>
            </CRow>

            {(formData.role === 'practice_admin' ||
              formData.role === 'physician' ||
              formData.role === 'physician_assistant') && (
              <>
                <CRow className="mb-3">
                  <CCol style={{ paddingRight: '10' }}>
                    <CFormLabel>
                      Practice<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.practice}
                      name="practice"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                  <CCol style={{ paddingLeft: '0' }}>
                    <CFormLabel>
                      Practice Locations<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.practiceLocation}
                      name="practiceLocation"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                </CRow>
              </>
            )}

            {formData.role === 'technician' && (
              <>
                <CRow className="mb-3">
                  <CCol style={{ paddingRight: '10' }}>
                    <CFormLabel>
                      Monitoring Center<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.monitoringCenter}
                      name="monitoringCenter"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                  <CCol style={{ paddingLeft: '0' }}>
                    <CFormLabel>
                      Monitoring Center Location<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.monitoringCenterLocation}
                      name="monitoringCenterLocation"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                </CRow>
              </>
            )}

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  First Name<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleInputChange}
                />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Last Name<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleInputChange}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol xs={6} style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Contact Number<span className="text-danger">*</span>
                </CFormLabel>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneInput
                    name="phone"
                    value={formData.phone}
                    onChange={(value) => {
                      setFormData({ ...formData, phone: value })
                    }}
                    enableSearch={true} // Allows searching for country by name
                    countryCodeEditable={false} // Disables editing the dial code
                    className="PhoneInput"
                  />
                </div>
              </CCol>
              <CCol xs={6} style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Email ID<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  type="email"
                  required
                  value={formData.contactEmail}
                  name="contactEmail"
                  onChange={handleInputChange}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol xs={6} style={{ paddingRight: '10' }}>
                <CFormLabel>
                  User Name<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.username}
                  name="username"
                  onChange={handleInputChange}
                  disabled
                />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton
            color="white"
            style={{ width: '150px', border: '1px solid black' }}
            onClick={() => {
              onClose()
            }}
          >
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '150px' }} onClick={handleSubmit}>
            Confirm
          </CButton>
          {/* {renderToasts} */}
        </CModalFooter>
      </CModal>

      <EditModel
        isVisible={isModalVisible}
        onClose={cancelEdit}
        confirmEdit={confirmEdit}
        cancelEdit={cancelEdit}
        text="Are you sure you want to edit the user details?"
      />
    </>
  )
}

export default EditUserModal
