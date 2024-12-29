import React, { useState, useEffect } from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton, CForm, CFormInput, CFormSelect, CRow, CCol, CFormLabel } from '@coreui/react-pro'
import { cilPlus } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { getPractice, getPracticeLocation, addUsers ,getMonitoringCenter,getMonitoringCenterLocation,editUsers,getUsers,getPracticeList,editPracticeLocation,getMonitoringCenterList,editMonitoringCenterLocation} from 'src/service/admin.js'
import useToast from 'src/utils/toast.js';
import EditModel from 'src/components/models/Edit.js'
import AddMonitoringCenterModal from 'src/components/models/technician/MonitoringCenter.js'
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const EditMonitoringCenterModal = ({ isVisible, onClose ,monitoringCenterLocationId,onMonitoringCenterUpdated}) => {
  console.log(monitoringCenterLocationId)
  const { showToast, renderToasts } = useToast();
  const initialFormData={
    monitoringCenterName:'',
    monitoringCenterId:  null,
    monitoringCenterLocationId:  null,
    monitoringCenterLocationName: '',
    primaryContactName: '',
    emailId: '',
    primaryContactPhone: '',
    address1: '',
    pincode:'',
    country:'',
    state:  '',
    city:''
  }
  const [formData, setFormData] = useState(initialFormData)
  const [isModalVisible, setIsModalVisible] = useState(false);

  const fetchUserData = async () => {
    const response = await getMonitoringCenterList({monitoringCenterLocationId})
    setFormData({
        ...formData,
        monitoringCenterName: response.resData[0].monitoringCenterName||'',
        monitoringCenterId: response.resData[0].monitoringCenterId||null,
        monitoringCenterLocationId: response.resData[0].monitoringCenterLocationId||null,
        monitoringCenterLocationName: response.resData[0].monitoringCenterLocationName||'',
        primaryContactName: response.resData[0].primaryContactName||'',
        emailId: response.resData[0].emailId||'',
        primaryContactPhone: response.resData[0].primaryContactPhone||'',
        address1: response.resData[0].address1||'',
        pincode: response.resData[0].pincode||'',
        country: response.resData[0].country||'',
        state: response.resData[0].state||'',
        city: response.resData[0].city||''
      })
  }

  useEffect(() => {
    if (isVisible && monitoringCenterLocationId) {
      fetchUserData();
    }
  }, [isVisible, monitoringCenterLocationId]);
  


  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }
  

  const cleanFormData = (data) => {
    return Object.fromEntries(Object.entries(data).filter(([_, value]) => value !== '' && value !== null));
  };
  const snakeToTitleCase = (str) => {
    return str
      .replace(/_/g, ' ')         // Replace underscores with spaces
      .toLowerCase()              // Convert all letters to lowercase
      .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize the first letter of each word
  };
  const handleSubmit = async () => {
    // Open confirmation modal
    setIsModalVisible(true);
  };

  const validateFields = () => {
    const requiredFields = ['monitoringCenterName', 'monitoringCenterId', 'monitoringCenterLocationId','monitoringCenterLocationName', 'primaryContactName', 'emailId', 'address1', 'state','country','city','pincode']
    for (const field of requiredFields) {
      if (!formData[field]) {
        alert(`${field} is required.`)
        return false
      }
    }
    return true
  }
  const confirmEdit = async () => {
    if (!validateFields()) {
        // If validation fails, close the modal and restore form values
        setIsModalVisible(false);
        return
    }

    try {
      console.log('formData',formData)
      const cleanedData = cleanFormData(formData);
      console.log('cleanedData',cleanedData)
      await editMonitoringCenterLocation(cleanedData)
      showToast('Monitoring Center Location updated successfully');
      onMonitoringCenterUpdated()  // Notify the parent component
      onClose()
      setFormData(initialFormData)
      setIsModalVisible(false); 
    } catch (error) {
      console.log(error)
      if (error.response && error.response.data) {
        const errorData = error.response.data;

        if (Array.isArray(errorData.message)) {
            // Handle validation errors
            errorData.message.forEach((err) => {
                showToast(err.message);
            })
        } else {
            // Handle general error messages
            showToast(errorData.message || 'An error occurred');
        }
    } else {
        // Network or unexpected errors
        showToast('An unexpected error occurred');
    }
}
    }


  const cancelEdit = () => {
    setIsModalVisible(false); // Close modal on cancel
  };

    const resetForm = () => {
        setFormData(initialFormData);  // Reset form data to initial values
      }
      const handleClose = () => {
        resetForm();
        onClose();
      };
  return (
    <>
      {renderToasts()}
      <CModal visible={isVisible} onClose={handleClose} alignment="center" size="md">
        <CModalHeader className="border-0">
          <h5 className="modal-title">Edit User</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
          
  
                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>
                    Monitoring Center<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.monitoringCenterName} name="monitoringCenterName" onChange={handleInputChange}  />
                  </CCol>
                  <CCol>
                    <CFormLabel>
                    Monitoring Center Location<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.monitoringCenterLocationName} name="monitoringCenterLocationName" onChange={handleInputChange} />
                  </CCol>
                </CRow>
             

         
                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>
                      Primary Contact Name<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.primaryContactName} name="primaryContactName" onChange={handleInputChange} />
                  </CCol>
                  <CCol>
                    <CFormLabel>
                     Primary Contact Email<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.emailId} name="emailId" onChange={handleInputChange} />
                  </CCol>
                </CRow>
            

            <CRow className="mb-3">
              {/* <CCol>
                <CFormLabel>Primary Contact Number<span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="primaryContactPhone" value={formData.primaryContactPhone} onChange={handleInputChange} />
              </CCol> */}
               <CCol>
      <CFormLabel>
      Primary Contact Number<span className="text-danger">*</span>
      </CFormLabel>
      <div style={{ display: 'flex', alignItems: 'center' }}>
      <PhoneInput
                 country={'in'} // Default country set to India
                 name="primaryContactPhone"
                 value={formData.primaryContactPhone}
                 onChange={(value) => {
                    // value is the phone number string from PhoneInput
                    setFormData({ ...formData, phone: value });
                  }}
                 enableSearch={true} // Allows searching for country by name
                 preferredCountries={['us', 'in', 'gb']} // Moves preferred countries to the top
                 countryCodeEditable={false} // Disables editing the dial code
             />
            </div>
    </CCol>
              <CCol>
                <CFormLabel>Address 1<span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="address1" value={formData.address1} onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
            <CCol>
                <CFormLabel>Pin Code<span className="text-danger">*</span></CFormLabel>
                <CFormInput type="email" required value={formData.pincode} name="pincode" onChange={handleInputChange} />
              </CCol>
              <CCol>
                <CFormLabel>Country<span className="text-danger">*</span></CFormLabel>
                <CFormInput type="email" required value={formData.country} name="country" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>State<span className="text-danger">*</span></CFormLabel>
                <CFormInput required value={formData.state} name="state" onChange={handleInputChange} readOnly />
              </CCol>
              <CCol>
                <CFormLabel>City<span className="text-danger">*</span></CFormLabel>
                <CFormInput type="email" required value={formData.city} name="city" onChange={handleInputChange} />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton color="white" style={{ width: '150px', border: '1px solid black' }} onClick={() => { onClose(); resetForm(); }}>
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '150px' }} onClick={handleSubmit}>
            Confirm
          </CButton>
          {/* {renderToasts()} */}
         
        </CModalFooter>
      </CModal>

      <EditModel
        isVisible={isModalVisible}
        onClose={cancelEdit}
        confirmEdit={confirmEdit}
        cancelEdit={cancelEdit}
        text='Are you sure you want to edit the monitoring center details?'
      />
    </>
  )
}

export default EditMonitoringCenterModal
