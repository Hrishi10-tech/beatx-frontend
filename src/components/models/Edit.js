import { CModal, CModalHeader, CModalBody, CModalFooter, CButton } from '@coreui/react-pro'
import React from 'react'

const EditModal = ({ isVisible, onClose, confirmEdit, text }) => {
  return (
    <>
      <CModal visible={isVisible} onClose={onClose} alignment="center" backdrop="static">
        <CModalHeader>Confirm Edit</CModalHeader>
        <CModalBody className="d-flex justify-content-center">{text}</CModalBody>
        <CModalFooter className="d-flex justify-content-center">
          <CButton color="secondary" onClick={onClose} className="me-2">
            Cancel
          </CButton>
          <CButton color="primary" onClick={confirmEdit} className="text-white">
            Edit
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default EditModal
