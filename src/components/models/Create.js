    import React from 'react'
    import { CModal, CModalHeader, CModalBody,CModalFooter,CButton } from '@coreui/react-pro'

    const CreateModal = ({ isVisible, onClose, confirmCreate, cancelCreate,text }) => {
    return (
        <>
        <CModal visible={isVisible} onClose={onClose} alignment="center" size="md"  backdrop="static">
        <CModalHeader>Confirm Create</CModalHeader>
            <CModalBody className="d-flex justify-content-center">
           {text}
            </CModalBody>
            <CModalFooter className="d-flex justify-content-center">
            <CButton color="secondary" onClick={cancelCreate}  className="me-2">
                Cancel
            </CButton>
            <CButton color="primary" onClick={confirmCreate}  className="text-white">
                Create
            </CButton>
            </CModalFooter>
        </CModal>
        </>
    )
    }

    export default CreateModal
