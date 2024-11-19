import React, { useState } from 'react'
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CForm,
  CFormInput,
  CFormSelect,
  CRow,
  CCol,
  CFormLabel,
} from '@coreui/react-pro'
import { addDeviceName } from '../../../service/device'

const AddDeviceNameModal = ({ isVisible, onClose, updatedData }) => {
  const [deviceName, setDeviceName] = useState()
  const handleSubmit = async (e) => {
    const name = deviceName.trim()
    if (!name) {
      return alert('enter device name ')
    }

    try {
      e.preventDefault()
      await addDeviceName(name)
      setDeviceName('')
      onClose()
      updatedData()
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm">
      <CForm>
        <CModalHeader>
          <h5 className="modal-title">Add Device</h5>
        </CModalHeader>
        <CModalBody>
          {/* User Type Field */}
          <CRow>
            <CCol>
              <CFormInput
                label="Device"
                required
                onChange={(e) => setDeviceName(e.target.value)}
                value={deviceName}
              />
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton
            color="white"
            style={{ width: '40%', border: '1px solid black' }}
            onClick={onClose}
          >
            Cancel
          </CButton>
          <CButton color="primary" type="submit" onClick={handleSubmit} style={{ width: '40%' }}>
            Add
          </CButton>
        </CModalFooter>
      </CForm>
    </CModal>
  )
}

export default AddDeviceNameModal
