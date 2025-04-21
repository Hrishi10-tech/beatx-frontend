import React, { useState } from 'react'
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
import { changePassword } from '../../service/login'
import useToast from 'src/utils/toast.js'
import 'react-phone-input-2/lib/style.css'

const ChangePasswordModal = ({ isVisible, onClose }) => {
  const { showToast, renderToasts } = useToast()
  const initialFormData = {
    newPassword: '',
    currentPassword: '',
  }
  const [formData, setFormData] = useState(initialFormData)

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const cleanFormData = (data) => {
    return Object.fromEntries(
      Object.entries(data)
        .filter(([, value]) => value !== '' && value !== null)
        .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]), // Trim white spaces for string values
    )
  }

  const handleSubmit = async () => {
    // if (!validateFields()) return
    // Validate if the passwords match
    if (formData.newPassword !== formData.confirmPassword) {
      showToast('Passwords do not match!', 'danger')
      return
    }
    // Password validation
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z0-9!@#$%^&*(),.?":{}|<>]{8,20}$/
    if (!passwordRegex.test(formData.newPassword)) {
      showToast(
        'Password must be at least 8 characters long, include 1 uppercase letter, 1 number, and 1 special character.',
        'danger',
      )
      return false
    }

    try {
      const cleanedData = cleanFormData(formData)
      await changePassword(cleanedData)
      showToast('Password updated successfully', 'success')
      onClose()
      setFormData(initialFormData)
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
  const resetForm = () => {
    setFormData(initialFormData) // Reset form data to initial values
  }

  return (
    <>
      {renderToasts}
      <CModal visible={isVisible} onClose={onClose} alignment="center" backdrop="static">
        <CModalHeader className="border-0">
          <h5 className="modal-title">Change Password</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="mb-3">
              <CCol>
                <CFormLabel>
                  Current Password<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.currentPassword}
                  name="currentPassword"
                  onChange={handleInputChange}
                  type="password" // Ensure it's a password field
                />
              </CCol>
            </CRow>
            <CRow className="mb-3">
              <CCol>
                <CFormLabel>
                  New Password<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.newPassword}
                  name="newPassword"
                  onChange={handleInputChange}
                  type="password" // Ensure it's a password field
                />
              </CCol>
            </CRow>
            <CRow className="mb-3">
              <CCol>
                <CFormLabel>
                  Confirm Password<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.confirmPassword}
                  name="confirmPassword"
                  onChange={handleInputChange}
                  type="password" // Ensure it's a password field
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
              resetForm()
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
    </>
  )
}

export default ChangePasswordModal
