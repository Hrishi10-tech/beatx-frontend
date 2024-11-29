import React from 'react'
import {
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CFormSelect,
    CRow,
    CCol,
  } from '@coreui/react-pro';

const NotificationCriteria = ({isVisible, onClose}) => {
    return (
        <>
            <CModal visible={isVisible} onClose={onClose} alignment="center" size="md">
                <CModalHeader>
                    <CModalTitle style={{fontWeight:600}}>Notification Criteria</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    <div>

                    </div>
                </CModalBody>
            </CModal>
        </>
    )
}

export default NotificationCriteria