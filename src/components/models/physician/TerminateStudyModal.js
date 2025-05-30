import React from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton } from '@coreui/react-pro'

const TerminateStudyModal = ({ isVisible, onClose, onConfirm, title, message, confirmLabel }) => {
  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center">
      <CModalHeader className="border-0">
        <h5 className="modal-title">{title || 'Confirm Action'}</h5>
      </CModalHeader>

      <div style={{ borderTop: '1px solid #dee2e6', margin: 0 }}></div>

      <CModalBody className="text-center">
        <p className="mb-2 fw-semibold">{message || 'Are you sure you want to proceed?'}</p>
        <p className="text-muted small">This action cannot be undone.</p>

        <div className="d-flex justify-content-center gap-2 mt-4">
          <CButton style={{ backgroundColor: '#407BFF', color: 'white' }} onClick={onClose}>
            Cancel
          </CButton>
          <CButton style={{ backgroundColor: '#d11315', color: 'white' }} onClick={onConfirm}>
            {confirmLabel || 'Confirm'}
          </CButton>
        </div>
      </CModalBody>
    </CModal>
  )
}

export default TerminateStudyModal;

