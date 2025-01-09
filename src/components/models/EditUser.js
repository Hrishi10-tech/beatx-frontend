import React, { useState, useEffect } from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton, CForm, CFormInput, CFormSelect, CRow, CCol, CFormLabel } from '@coreui/react-pro'
import { cilPlus } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { getPractice, getPracticeLocation, addUsers ,getMonitoringCenter,getMonitoringCenterLocation,editUsers,getUsers} from 'src/service/admin.js'
import useToast from 'src/utils/toast.js';
import EditModel from 'src/components/models/Edit.js'
import AddMonitoringCenterModal from 'src/components/models/technician/MonitoringCenter.js'
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const EditUserModal = ({ isVisible, onClose ,userId,onUserUpdated}) => {
  const { showToast, renderToasts } = useToast();
  const initialFormData={
    username: '',
    password: '',
    firstname: '',
    lastname: '',
    phone: '',
    contactEmail: '',
    countryCode: 'IN', // Default to India
    dialCode: '+91',
    role:'' ,
    practice: '',
    practiceLocation: '',
    monitoringCenter: '',
    monitoringCenterLocation: ''
  }
  const [formData, setFormData] = useState(initialFormData)
  const [isModalVisible, setIsModalVisible] = useState(false);

  const fetchUserData = async () => {
    const response = await getUsers({userId})
    setFormData({
        ...formData,
        id:response.resData[0].id||null,
        role: response.resData[0].role || '',
        username: response.resData[0].username || '',
        firstname: response.resData[0].firstname || '',
        lastname: response.resData[0].lastname || '',
        phone: response.resData[0].phone || '',
        contactEmail: response.resData[0].contactEmail || '',
        practice: response.resData[0].practice || '',
        practiceLocation: response.resData[0].practiceLocation || '',
        monitoringCenter: response.resData[0].monitoringCenter || '',
        monitoringCenterLocation: response.resData[0].monitoringCenterLocation || '',
      })
    setUserType(response.roleId)  // Set initial role type for conditional rendering
  }

  useEffect(() => {
    if (userId) fetchUserData()
  }, [userId])


  // const handleInputChange = (e) => {
  //   setFormData({ ...formData, [e.target.name]: e.target.value })
  // }
  const handleInputChange = (e) => {
    const { name, value } = e.target;
  
    if (name === 'contactEmail') {
      setFormData(prevFormData => {
        const updatedData = {
          ...prevFormData,
          contactEmail: value,  // Update email
          username: value,      // Sync username with email
        };
        return updatedData;
      });
    } else {
      setFormData(prevFormData => {
        const updatedData = {
          ...prevFormData,
          [name]: value,  // Update the changed field
        };
        return updatedData;
      });
    }
  };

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

  const confirmEdit = async () => {
    // if (!validateFields()) return

    try {
      const cleanedData = cleanFormData(formData);
      await editUsers(cleanedData)
      showToast('User updated successfully','success');
      onUserUpdated()  // Notify the parent component
      onClose()
      setFormData(cleanedData)
      setIsModalVisible(false); 
    } catch (error) {
      if (error.response && error.response.data) {
        const errorData = error.response.data;

        if (Array.isArray(errorData.message)) {
            // Handle validation errors
            errorData.message.forEach((err) => {
                showToast(err.message,'danger');
            })
        } else {
            // Handle general error messages
            showToast(errorData.message || 'An error occurred','danger');
        }
    } else {
        // Network or unexpected errors
        showToast('An unexpected error occurred','danger');
    }
}
    }


  const cancelEdit = () => {
    setIsModalVisible(false); // Close modal on cancel
    // setFormData(initialFormData);
  };

    const resetForm = () => {
        setFormData(initialFormData);  // Reset form data to initial values
      }

  return (
    <>
      {renderToasts}
      <CModal visible={isVisible} onClose={onClose} alignment="center" size="md" backdrop="static" className={isModalVisible ? 'dimmed-modal' : ''}>
        <CModalHeader className="border-0">
          <h5 className="modal-title">Edit User</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="mb-3">
              <CCol>
                <CFormLabel> 
                  User Type<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput required  value={snakeToTitleCase(formData.role)}  name="username" onChange={handleInputChange} readOnly />
              </CCol>
            </CRow>

            {(formData.role === 'practice_admin' || formData.role === 'physician' || formData.role === 'physician_assistant') && (
              <>
                <CRow className="mb-3">
                  <CCol style={{ paddingRight: '10' }}>
                    <CFormLabel>
                      Practice<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.practice} name="practice" onChange={handleInputChange} readOnly />
                  </CCol>
                  <CCol  style={{ paddingLeft: '0' }}>
                    <CFormLabel>
                      Practice Locations<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.practiceLocation} name="practiceLocation" onChange={handleInputChange} readOnly/>
                  </CCol>
                </CRow>
              </>
            )}

            {(formData.role === 'technician') && (
              <>
                <CRow className="mb-3">
                  <CCol style={{ paddingRight: '10' }}>
                    <CFormLabel>
                      Monitoring Center<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.monitoringCenter} name="monitoringCenter" onChange={handleInputChange} readOnly/>
                  </CCol>
                  <CCol  style={{ paddingLeft: '0' }}>
                    <CFormLabel>
                      Monitoring Center Location<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.monitoringCenterLocation} name="monitoringCenterLocation" onChange={handleInputChange} readOnly/>
                  </CCol>
                </CRow>
              </>
            )}

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>First Name<span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="firstname" value={formData.firstname} onChange={handleInputChange} />
              </CCol>
              <CCol  style={{ paddingLeft: '0' }}>
                <CFormLabel>Last Name<span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="lastname" value={formData.lastname} onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
            <CCol xs={6} style={{ paddingRight: '10' }}>
      <CFormLabel>
        Contact Number<span className="text-danger">*</span>
      </CFormLabel>
      <div style={{ display: 'flex', alignItems: 'center' }}>
      <PhoneInput
                //  country={'in'} // Default country set to India
                 name="phone"
                 value={formData.phone}
                 onChange={(value) => {
                    // value is the phone number string from PhoneInput
                    setFormData({ ...formData, phone: value });
                  }}
                 enableSearch={true} // Allows searching for country by name
                 preferredCountries={['us', 'in', 'gb']} // Moves preferred countries to the top
                 countryCodeEditable={false} // Disables editing the dial code
                 className="PhoneInput"
             />
            </div>
    </CCol>
              <CCol xs={6} style={{ paddingLeft: '0' }}>
                <CFormLabel>Email ID<span className="text-danger">*</span></CFormLabel>
                <CFormInput type="email" required value={formData.contactEmail} name="contactEmail" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol xs={6} style={{ paddingRight: '10' }}>
                <CFormLabel>User Name<span className="text-danger">*</span></CFormLabel>
                <CFormInput required value={formData.username} name="username" onChange={handleInputChange} readOnly />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton color="white" style={{ width: '150px', border: '1px solid black' }} onClick={() => { onClose(); }}>
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '150px' }} onClick={handleSubmit}>
            Confirm
          </CButton>
          {/* {renderToasts} */}
         
        </CModalFooter>
      </CModal>

      <EditModel
        isVisible={isModalVisible}
        onClose={cancelEdit}
        confirmEdit={confirmEdit}
        cancelEdit={cancelEdit}
        text='Are you sure you want to edit the user details?'
      />
    </>
  )
}

export default EditUserModal
