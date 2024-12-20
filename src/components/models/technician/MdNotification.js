import React, { useState } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormCheck,
  CRow,
  CCol,
  CFormTextarea,
} from '@coreui/react-pro';

const MdNotification = ({ isVisible, onClose, onSubmit }) => {
  const [selectedCheckbox, setSelectedCheckbox] = useState(null); // Single selection
  const [isReportChecked, setIsReportChecked] = useState(false);
  const [selectedReportOption, setSelectedReportOption] = useState('');
  const [otherText, setOtherText] = useState('');

  const checkboxesLeft = ['Pause', 'AF', 'Noise', 'Normal'];
  const checkboxesRight = ['AVB', 'SVT', 'AT'];
  const reportOptions = ['Entire Episode', 'Onset', 'Termination'];

  const handleCheckboxChange = (label) => {
    setSelectedCheckbox(label); // Replace with the selected value
  };

  const handleReportOptionChange = (option) => {
    setSelectedReportOption(option);
  };

  const handleSave = () => {
    const selectedValues = {
      selectedCheckbox, // Single selected checkbox
      isReportChecked,
      selectedReportOption,
      otherText,
    };
    // console.log('selected values', selectedValues);
    onSubmit(selectedValues);
    // Reset the form fields
    setSelectedCheckbox(null);  
    setIsReportChecked(false);  
    setSelectedReportOption(''); 
    setOtherText('');

    onClose();
  };

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm">
      <CModalHeader>
        <CModalTitle style={{ fontWeight: 600 }}>Rhythm Annotation</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CRow>
          <CCol>
            {checkboxesLeft.map((label) => (
              <CFormCheck
                key={label}
                label={label}
                onChange={() => handleCheckboxChange(label)}
                checked={selectedCheckbox === label}
              />
            ))}
          </CCol>
          <CCol>
            {checkboxesRight.map((label) => (
              <CFormCheck
                key={label}
                label={label}
                onChange={() => handleCheckboxChange(label)}
                checked={selectedCheckbox === label}
              />
            ))}
          </CCol>
        </CRow>
        <CFormCheck
          className="mt-3"
          label="Report"
          onChange={() => setIsReportChecked(!isReportChecked)}
          checked={isReportChecked}
        />
        {isReportChecked && (
          <div className="mt-3">
            {reportOptions.map((option) => (
              <CFormCheck
                key={option}
                type="radio"
                name="reportOptions"
                label={option}
                onChange={() => handleReportOptionChange(option)}
                checked={selectedReportOption === option}
              />
            ))}
          </div>
        )}
        {/* <div className="mt-4">
            <CFormTextarea
                label="Others"
                placeholder="Add additional comments here..."
                value={otherText}
                onChange={(e) => setOtherText(e.target.value)}
            />
        </div> */}
        <div className="mt-4">
          <CFormTextarea
            label="Others"
            placeholder="Preliminary findings..."
            rows={5}
            style={{ height: '80px' }}
            value={otherText}
            onChange={(e) => setOtherText(e.target.value)}
          />
        </div>
      </CModalBody>
      <CModalFooter className="d-flex justify-content-center" style={{ gap: '16px', padding: 8 }}>
        <CButton
          color=""
          style={{ border: '1px solid #98A0B4', width: '40%', padding: '4px 0', backgroundColor: '#ff4d4d', color: '#fff' }}
          onClick={onClose}
        >
          Cancel
        </CButton>
        <CButton
          color="primary"
          style={{ border: '1px solid #98A0B4', width: '40%', padding: '4px 0', color: '#fff' }}
          onClick={handleSave}
        >
          Send MDN
        </CButton>
      </CModalFooter>
    </CModal>
  );
};

export default MdNotification;
