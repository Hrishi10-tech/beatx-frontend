
import React from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton, CRow, CCol, CModalTitle, CFormLabel, CFormInput } from '@coreui/react-pro'


const PatientFilterModal = ({ isVisible, onClose, onConfirm }) => {
    return (
        
        <CModal visible={isVisible} onClose={onClose} alignment="center">
            <CModalHeader className="border-0"></CModalHeader>
            <div style={{ borderTop: '1px solid #dee2e6', margin: 0 }}></div>
            <CModalBody>
            <CRow>
                <CCol>
                    <CModalTitle className="font-weight-bold">Filter</CModalTitle>
                </CCol>
                <CCol className="text-end">
                    <span style={{ cursor: 'pointer', color: '#407bff' }}>
                        Reset all
                    </span>
                </CCol>
            </CRow>
            <CRow className="mt-3">
                <CCol>
                    <CFormLabel className="fw-semibold small">
                        Patient name / ID<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                        required
                        // name="firstname"
                        // value={formData.firstname}
                        // onChange={handleInputChange}
                    />
                </CCol>
                <CCol>
                    <CFormLabel className="fw-semibold small">
                        Device Model<span className="text-danger">*</span>
                    </CFormLabel>
                    <select className="form-select">
                        <option disabled selected>Select Model</option>
                        <option value="1">One</option>
                        <option value="2">Two</option>
                        <option value="3">Three</option>
                    </select>
                </CCol>
            </CRow>
            <CRow className="mt-3">
                <CCol>
                    <CFormLabel className="fw-semibold small">
                    Available Devices<span className="text-danger">*</span>
                    </CFormLabel>
                    <select className="form-select">
                        <option disabled selected>Select Available Devices</option>
                        <option value="1">One</option>
                        <option value="2">Two</option>
                        <option value="3">Three</option>
                    </select>
                </CCol>
                <CCol>
                    <CFormLabel className="fw-semibold small">
                    Study Type<span className="text-danger">*</span>
                    </CFormLabel>
                    <select className="form-select">
                        <option disabled selected>
                        Select Study Type
                        </option>
                        <option value="1">One</option>
                        <option value="2">Two</option>
                        <option value="3">Three</option>
                    </select>
                </CCol>
            </CRow>
            <CRow className="mt-3">
            <CCol>
                <CFormLabel className="fw-semibold small">
                    Duration <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                    type="number"
                    min={1}
                    step={1}
                    placeholder="Days"
                    // value={duration}
                    // onChange={(e) => setDuration(Number(e.target.value))}
                />
            </CCol>

                <CCol>
                    <CFormLabel className="fw-semibold small">
                    Orientation<span className="text-danger">*</span>
                    </CFormLabel>
                    <select className="form-select">
                        <option disabled selected>Select Orientation</option>
                        <option value="1">One</option>
                        <option value="2">Two</option>
                        <option value="3">Three</option>
                    </select>
                </CCol>
            </CRow>
            
            <CModalFooter className="d-flex justify-content-center gap-2 mt-4">
                <CButton color="secondary" onClick={onClose} style={{ width: '40%' }}>
                    Cancel
                </CButton>
                <CButton color="primary" onClick={onClose} style={{ width: '40%' }}>
                    Save
                </CButton>
            </CModalFooter>
            </CModalBody>
        </CModal>
       
    )
}

export default PatientFilterModal