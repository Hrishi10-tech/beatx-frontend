import React, { useState } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormSelect,
  CFormCheck,
  CRow,
  CCol,
} from '@coreui/react-pro';
import DateRangePicker from '../DateRangePicker';

const UserFilterModal = ({ isVisible, onClose }) => {
  // State for Created Date range
  const [createdDateRange, setCreatedDateRange] = useState([null, null]);
  const [isCreatedDateChecked, setIsCreatedDateChecked] = useState(false);

  // State for Modified Date range
  const [modifiedDateRange, setModifiedDateRange] = useState([null, null]);
  const [isModifiedDateChecked, setIsModifiedDateChecked] = useState(false);

  const handleReset = () => {
    setCreatedDateRange([null, null]);
    setModifiedDateRange([null, null]);
    setIsCreatedDateChecked(false);
    setIsModifiedDateChecked(false);
  };

  return (
    <>
      {/* Modal */}
      <CModal visible={isVisible} onClose={onClose} alignment="end" size="md">
        <CModalHeader>
        </CModalHeader>
        <CModalBody>
        <CRow className="mb-3 d-flex justify-content-between">
    <CCol>
      <CModalTitle className="font-weight-bold">Filter</CModalTitle>
    </CCol>
    <CCol className="text-end">
    <span
        onClick={handleReset}
        style={{ cursor: 'pointer', color: 'blue' }}
      >
        Reset all
      </span>
    </CCol>
  </CRow>
          {/* User Type */}
          <CRow className="mb-3">
            <CCol>
            <CFormCheck label={<span className="font-weight-bold">User Type</span>} />
              <CFormSelect aria-label="User Type">
                <option>Select one</option>
                {/* Add options here */}
              </CFormSelect>
            </CCol>
          </CRow>

          {/* Practice and Monitoring Centre */}
          <CRow className="mb-3">
            <CCol>
              <CFormCheck label={<span className="font-weight-bold">Practice</span>} />
              <CFormSelect aria-label="Practice Select">
                <option>Select one</option>
                {/* Add options here */}
              </CFormSelect>
            </CCol>
            <CCol>
              <CFormCheck label={<span className="font-weight-bold">Monitoring Centre</span>} />
              <CFormSelect aria-label="Monitoring Centre Select">
                <option>Select one</option>
                {/* Add options here */}
              </CFormSelect>
            </CCol>
          </CRow>

          {/* Created Date and Modified Date Range Pickers Side by Side */}
          <CRow className="mb-3">
            <CCol>
              <CFormCheck
                label={<span className="font-weight-bold">Created Date</span>}
                checked={isCreatedDateChecked}
                onChange={() => setIsCreatedDateChecked(!isCreatedDateChecked)}
              />
              {isCreatedDateChecked && (
                <DateRangePicker
                  dateRange={createdDateRange}
                  setDateRange={setCreatedDateRange}
                />
              )}
            </CCol>
            <CCol>
              <CFormCheck
                label={<span className="font-weight-bold">Modified Date</span>}
                checked={isModifiedDateChecked}
                onChange={() => setIsModifiedDateChecked(!isModifiedDateChecked)}
              />
              {isModifiedDateChecked && (
                <DateRangePicker
                  dateRange={modifiedDateRange}
                  setDateRange={setModifiedDateRange}
                />
              )}
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={onClose}>
            Cancel
          </CButton>
          <CButton color="primary">Save</CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default UserFilterModal;
