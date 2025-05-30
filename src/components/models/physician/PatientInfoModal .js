import React, { useState, useEffect } from 'react';
import { CModal, CModalHeader, CModalBody, CRow, CCol, } from '@coreui/react-pro'

// import { CModal, CModalHeader, CModalBody, CRow, CCol } from '@coreui/react';
import { FaUser, FaMapMarkerAlt, FaNotesMedical, FaStethoscope, FaFileMedical, FaHospital } from 'react-icons/fa';

const SectionHeader = ({ icon: Icon, title }) => (
  <div className="d-flex align-items-center gap-2 mt-4 mb-2">
    <Icon className="text-primary" />
    <h6 className="m-0">{title}</h6>
  </div>
);

const PatientInfoModal = ({ isVisible, onClose, patientData }) => {
  const dividerStyle = {
    borderTop: '1px solid #e0e0e0',
    margin: '20px 0',
  };

  const renderDetailRow = (labels) => (
    <CRow className="mb-2">
      {labels.map(({ label, value }, idx) => (
        <CCol key={idx} md={4} className="d-flex justify-content-between">
          <span  style={{ marginRight: '6px' }}>
            <strong>{label}:</strong>
          </span>
          <span className="text-muted" style={{ fontWeight: 600, color: '#212529' }}>
            {value || '-'}
          </span>
        </CCol>
      ))}
    </CRow>
  );
  
  

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="xl" backdrop="static">
      <CModalHeader className="border-0 pb-0">
        <h5 className="modal-title">Patient Details</h5>
      </CModalHeader>
      <div className="mt-3" style={{ borderTop: '1px solid #DEE2E6', margin: 0 }}></div>
      <CModalBody className="pt-0 pb-4 px-4">

        {/* New Patient */}
        <SectionHeader icon={FaUser} title="New Patient" />
        {renderDetailRow([
          { label: 'First Name', value: patientData?.firstname },
          { label: 'Middle Name', value: patientData?.middlename },
          { label: 'Last Name', value: patientData?.lastname },
        ])}
        {renderDetailRow([
          { label: 'Gender', value: patientData?.gender },
          { label: 'Date of Birth', value: patientData?.dob },
          { label: 'Email ID', value: patientData?.email },
        ])}
        {renderDetailRow([
          { label: 'Mobile No.', value: patientData?.phone },
          { label: 'Alternate Mobile No.', value: patientData?.properties?.alternatePhoneno },
          { label: 'Preferred Language', value: patientData?.properties?.preferredLanguage },
        ])}

        <div className="mt-3" style={{ borderTop: '1px solid #DEE2E6', margin: 0 }}></div>

        {/* Address */}
        <SectionHeader icon={FaMapMarkerAlt} title="Address" />
        {renderDetailRow([
          { label: 'Street 1', value: patientData?.address1 },
          { label: 'Street 2', value: patientData?.address2 },
          { label: 'District/City', value: patientData?.city },
        ])}
        {renderDetailRow([
          { label: 'Zipcode', value: patientData?.zipcode },
          { label: 'State', value: patientData?.state },
          { label: 'Country', value: patientData?.country },
        ])}

        <div className="mt-3" style={{ borderTop: '1px solid #DEE2E6', margin: 0 }}></div>

        {/* Insurance */}
        <SectionHeader icon={FaFileMedical} title="Insurance" />
        {patientData?.PatientInsurances?.map((insurance, index) => (
          <div key={insurance.id || index} className="mb-3">
            <h6 className="fw-bold text-primary mb-2">#{index + 1} Insurance</h6>
            {renderDetailRow([
              { label: 'Insurance', value: insurance.name },
              { label: 'Policy Number', value: insurance.insuranceId },
              { label: 'Expiry Date', value: insurance.expDate },
            ])}
            {renderDetailRow([
              { label: 'Carrier Name 1', value: insurance.carrierName1 },
              { label: 'Carrier Name 2', value: insurance.carrierName2 },
              { label: 'Group ID 1', value: insurance.groupId1 },
              // { label: 'Group ID 2', value: insurance.groupId2 },
            ])}
          </div>
        ))}

        <div className="mt-3" style={{ borderTop: '1px solid #DEE2E6', margin: 0 }}></div>

        {/* Complaints */}
        <SectionHeader icon={FaNotesMedical} title="Complaints" />
        <CRow className="mb-2">
          {patientData?.diagnosisInformation?.complaints?.map((item, idx) => (
            <CCol key={idx} className="d-flex align-items-center mb-1" xs={4}>
              <span
                style={{
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  backgroundColor: 'green',
                  borderRadius: '50%',
                  marginRight: '8px',
                }}
              />
              <span>{item}</span>
            </CCol>
          ))}
        </CRow>
        {/* Other Complaints */}
        {patientData?.diagnosisInformation?.otherComplaints?.length > 0 && (
          <>
            <h6 className="mt-2 ms-2 text-muted">Other Complaints:</h6>
            <CRow className="mb-2">
              {patientData.diagnosisInformation.otherComplaints.map((item, idx) => (
                <CCol key={idx} className="d-flex align-items-center mb-1" xs={4}>
                  <span
                    style={{
                      display: 'inline-block',
                      width: '8px',
                      height: '8px',
                      backgroundColor: 'green',
                      borderRadius: '50%',
                      marginRight: '8px',
                    }}
                  />
                  <span>{item}</span>
                </CCol>
              ))}
            </CRow>
          </>
        )}

        <div className="mt-3" style={{ borderTop: '1px solid #DEE2E6', margin: 0 }}></div>

        {/* Diagnosis */}
        <SectionHeader icon={FaStethoscope} title="Diagnosis Information" />
        {renderDetailRow([
          { label: 'Medication', value: patientData?.diagnosisInformation?.medication },
          { label: 'Indication', value: patientData?.diagnosisInformation?.indication },
          { label: 'Reason for Test', value: patientData?.diagnosisInformation?.reasonForTest },
        ])}
        {renderDetailRow([
          { label: 'Report Type', value: patientData?.diagnosisInformation?.reportType },
        ])}

        <div className="mt-3" style={{ borderTop: '1px solid #DEE2E6', margin: 0 }}></div>

        {/* Practice */}
        <SectionHeader icon={FaHospital} title="Practice" />
        {renderDetailRow([
          { label: 'Practice Name', value: patientData?.PracticeLocation?.Practice?.name },
          { label: 'Physician', value: patientData?.physician?.firstname + ' ' + patientData?.physician?.lastname },
          { label: 'Physician Assistant', value: patientData?.physicianAssistant?.firstname + ' ' + patientData?.physicianAssistant?.lastname },
        ])}

      </CModalBody>
    </CModal>
  );
};

export default PatientInfoModal;
