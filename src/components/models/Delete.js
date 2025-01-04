import React from 'react'
import { CModal, CModalHeader, CModalBody,CModalFooter,CButton } from '@coreui/react-pro'

const DeleteModal = ({ isVisible, onClose, confirmDelete, cancelDelete,text }) => {
  return (
    <>
      <CModal visible={isVisible} onClose={onClose} alignment="center" size="md"  backdrop="static">
      <CModalHeader>Confirm Deletion</CModalHeader>
        <CModalBody>
        {text}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={cancelDelete}>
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
