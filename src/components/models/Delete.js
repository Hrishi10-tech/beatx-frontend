import { CModal, CModalHeader, CModalBody, CModalFooter, CButton } from '@coreui/react-pro'
import React from 'react'

const DeleteModal = ({ isVisible, onClose, confirmDelete, cancelDelete, text }) => {
  return (
    <>
      <CModal visible={isVisible} onClose={onClose} alignment="center" backdrop="static">
        <CModalHeader>Confirm Deletion</CModalHeader>
        <CModalBody className="d-flex justify-content-center">{text}</CModalBody>
        <CModalFooter className="d-flex justify-content-center">
          <CButton color="secondary" onClick={cancelDelete} className="me-2">
            Cancel
          </CButton>
          <CButton color="danger" onClick={confirmDelete}>
            Delete
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default DeleteModal
