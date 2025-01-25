    import React from 'react'
    import { CModal, CModalHeader, CModalBody,CModalFooter,CButton } from '@coreui/react-pro'

    const EditModal = ({ isVisible, onClose, confirmEdit, cancelEdit,text }) => {
    return (
        <>
        <CModal visible={isVisible} onClose={onClose} alignment="center" size="md"  backdrop="static">
        <CModalHeader>Confirm Edit</CModalHeader>
            <CModalBody className="d-flex justify-content-center">
           {text}
            </CModalBody>
            <CModalFooter className="d-flex justify-content-center">
            <CButton color="secondary" onClick={cancelEdit} className="me-2">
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
