import React, { useState, useEffect } from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton, CForm, CFormInput, CFormSelect, CRow, CCol, CFormLabel } from '@coreui/react-pro'
import { cilPlus } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { getPractice, getPracticeLocation, addUsers ,getMonitoringCenter,getMonitoringCenterLocation,editUsers,getUsers} from 'src/service/admin.js'
import useToast from 'src/utils/toast.js';
import AddPracticeModal from 'src/components/models/Practice.js'
import AddMonitoringCenterModal from 'src/components/models/MonitoringCenter.js'
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const EditUserModal = ({ isVisible, onClose ,userId,onUserUpdated}) => {
  const [userType, setUserType] = useState('')
  const [practiceOptions, setPracticeOptions] = useState([])
  const [practiceLocationOptions, setPracticeLocationOptions] = useState([])
  const [monitoringCenterOptions, setMonitoringCenterOptions] = useState([])
  const [monitoringCenterLocationOptions, setMonitoringCenterLocationOptions] = useState([])
  const { showToast, renderToasts } = useToast();
  const [PracticeModalVisible, setPracticeModalVisible] = useState(false)
  const [MonitoringCenterModalVisible, setMonitoringCenterModalVisible] = useState(false)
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

  const fetchUserData = async () => {
    console.log(userId)
    const response = await getUsers({userId})
    console.log(response)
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

//   const userTypes = [
//     { label: 'Practice Admin', value: 5 },
//     { label: 'Device Admin', value: 6 },
//     { label: 'Physician', value: 2 },
//     { label: 'Physician Assistant', value: 3 },
//     { label: 'Technician', value: 4 }
//   ]

//   const handleUserTypeChange = (e) => {
//     const selectedRole = userTypes.find(type => type.value === parseInt(e.target.value))
//     setUserType(selectedRole?.label || '')
//     setFormData({ ...formData, roleId: e.target.value })
//   }

//   const handlePracticeChange = async (e) => {
//     const practiceId = e.target.value
//     setFormData({ ...formData, practiceId })

//     if (practiceId) {
//       const response = await getPracticeLocation(practiceId)
//       setPracticeLocationOptions(
//         response.map(location => ({ label: location.name, value: location.id }))
//       )
//     }
//   }

//   const handleMonitoringCenterChange = async (e) => {
//     const monitoringCenterId = e.target.value
//     setFormData({ ...formData, monitoringCenterId })

//     if (monitoringCenterId) {
//       const response = await getMonitoringCenterLocation(monitoringCenterId)
//       setMonitoringCenterLocationOptions(
//         response.map(location => ({ label: location.name, value: location.id }))
//       )
//     }
//   }

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

//   const validateFields = () => {
//     const requiredFields = ['roleId', 'username', 'password', 'firstname', 'lastname', 'phone', 'contactEmail']
//     for (const field of requiredFields) {
//       if (!formData[field]) {
//         alert(`${field} is required.`)
//         return false
//       }
//     }
//     return true
//   }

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
    // if (!validateFields()) return

    try {
      const cleanedData = cleanFormData(formData);
      console.log(cleanedData)
      await editUsers(cleanedData)
      showToast('User updated successfully');
      onUserUpdated()  // Notify the parent component
      onClose()
      setFormData(initialFormData)
    } catch (error) {
      if (error.response && error.response.data) {
        const errorData = error.response.data;

        if (Array.isArray(errorData.message)) {
            // Handle validation errors
            errorData.message.forEach((err) => {
                showToast(err.message);
            });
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
    const resetForm = () => {
        setFormData(initialFormData);  // Reset form data to initial values
      }

  return (
    <>
     {/* <CToaster push={
        toastVisible && (
          <CToast autohide={true} delay={3000} visible={true} onClose={() => setToastVisible(false)}>
            <CToastBody>User created successfully!</CToastBody>
          </CToast>
        )
      } /> */}
      {renderToasts()}
      <CModal visible={isVisible} onClose={onClose} alignment="center" size="md">
        <CModalHeader className="border-0">
          <h5 className="modal-title">Add New User</h5>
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
                  <CCol>
                    <CFormLabel>
                      Practice<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.practice} name="username" onChange={handleInputChange} readOnly />
                  </CCol>
                  <CCol>
                    <CFormLabel>
                      Practice Locations<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.practiceLocation} name="username" onChange={handleInputChange} readOnly/>
                  </CCol>
                </CRow>
              </>
            )}

            {(formData.role === 'technician') && (
              <>
                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>
                      Monitoring Center<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.monitoringCenter} name="username" onChange={handleInputChange} readOnly/>
                  </CCol>
                  <CCol>
                    <CFormLabel>
                      Monitoring Center Location<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.monitoringCenterLocation} name="username" onChange={handleInputChange} readOnly/>
                  </CCol>
                </CRow>
              </>
            )}

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>First Name<span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="firstname" value={formData.firstname} onChange={handleInputChange} />
              </CCol>
              <CCol>
                <CFormLabel>Last Name<span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="lastname" value={formData.lastname} onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
            <CCol>
      <CFormLabel>
        Contact Number<span className="text-danger">*</span>
      </CFormLabel>
      <div style={{ display: 'flex', alignItems: 'center' }}>
      <PhoneInput
                 country={'in'} // Default country set to India
                 name="phone"
                 value={formData.phone}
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
                <CFormLabel>Email ID<span className="text-danger">*</span></CFormLabel>
                <CFormInput type="email" required name="contactEmail" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>User Name<span className="text-danger">*</span></CFormLabel>
                <CFormInput required value={formData.username} name="username" onChange={handleInputChange} />
              </CCol>
              {/* <CCol>
                <CFormLabel>Password<span className="text-danger">*</span></CFormLabel>
                <CFormInput type="password" required name="password" onChange={handleInputChange} />
              </CCol> */}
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
    </>
  )
}

export default EditUserModal
