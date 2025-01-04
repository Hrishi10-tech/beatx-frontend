    import React from 'react'
    import { CModal, CModalHeader, CModalBody,CModalFooter,CButton } from '@coreui/react-pro'

    const EditModal = ({ isVisible, onClose, confirmEdit, cancelEdit,text }) => {
    return (
        <>
        <CModal visible={isVisible} onClose={onClose} alignment="center" size="md"  backdrop="static">
        <CModalHeader>Confirm Edit</CModalHeader>
            <CModalBody>
           {text}
            </CModalBody>
            <CModalFooter>
            <CButton color="secondary" onClick={cancelEdit}>
                Cancel
            </CButton>
            <CButton color="danger" onClick={confirmEdit}>
                Edit
            </CButton>
            </CModalFooter>
        </CModal>
        </>
    )
    }

    export default EditModal
