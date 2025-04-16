import React, { useState, useEffect } from 'react'
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CForm,
  CFormInput,
  CFormSelect,
  CRow,
  CCol,
  CFormLabel,
  CInputGroupText,
  CInputGroup,
} from '@coreui/react-pro'
import {
  getPractice,
  getPracticeLocation,
  addUsers,
  getMonitoringCenter,
  getMonitoringCenterLocation,
} from 'src/service/admin.js'
import useToast from 'src/utils/toast.js'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import Select from 'react-select'
import CreateModel from 'src/components/models/Create.js'
import { Eye, EyeOff } from 'lucide-react'
import {
  isValidName,
  isValidMobileNumber,
  isValidEmail,
  isValidPassword,
} from 'src/utils/verifiers.js'
import _ from 'lodash'

const AddUserModal = ({ isVisible, onClose, onUserCreated }) => {
  const [userType, setUserType] = useState('')
  const [practiceOptions, setPracticeOptions] = useState([])
  const [practiceLocationOptions, setPracticeLocationOptions] = useState([])
  const [monitoringCenterOptions, setMonitoringCenterOptions] = useState([])
  const [monitoringCenterLocationOptions, setMonitoringCenterLocationOptions] = useState([])
  const { showToast, renderToasts } = useToast()
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const initialFormData = {
    roleId: null,
    practiceId: null,
    practiceLocationId: null,
    username: '',
    password: '',
    firstname: '',
    lastname: '',
    phone: '',
    contactEmail: '',
    countryCode: '', // Default to India
    dialCode: '',
    monitoringCenterId: null,
    monitoringCenterLocationId: null, // Default dial code for India
  }
  const [formData, setFormData] = useState(initialFormData)

  const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions(response.map((practice) => ({ label: practice.name, value: practice.id })))
  }

  const fetchMonitoringCenter = async () => {
    const response = await getMonitoringCenter()
    setMonitoringCenterOptions(
      response.map((practice) => ({ label: practice.name, value: practice.id })),
    )
  }

  useEffect(() => {
    fetchPractices()
    fetchMonitoringCenter()
  }, [])

  const userTypes = [
    { label: 'Practice Admin', value: 5 },
    { label: 'Device Admin', value: 6 },
    { label: 'Physician', value: 2 },
    { label: 'Physician Assistant', value: 3 },
    { label: 'Technician', value: 4 },
  ]

  const handleUserTypeChange = (e) => {
    const selectedRole = userTypes.find((type) => type.value === parseInt(e.target.value))
    setUserType(selectedRole?.label || null)
    setFormData({ ...formData, roleId: parseInt(e.target.value) })
  }

  const handlePracticeChange = async (selectedOption) => {
    const practiceId = selectedOption ? selectedOption.value : ''
    setFormData({ ...formData, practiceId ,practiceLocationId:null})

    if (practiceId) {
      const response = await getPracticeLocation(practiceId)
      setPracticeLocationOptions(
        response.map((location) => ({ label: location.name, value: location.id })),
      )
    }
  }

  const handleMonitoringCenterChange = async (selectedOption) => {
    const monitoringCenterId = selectedOption ? selectedOption.value : ''
    setFormData({ ...formData, monitoringCenterId,monitoringCenterLocationId:null })

    if (monitoringCenterId) {
      const response = await getMonitoringCenterLocation(monitoringCenterId)
      setMonitoringCenterLocationOptions(
        response.map((location) => ({ label: location.name, value: location.id })),
      )
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target

    if (name === 'username') {
      setFormData({ ...formData, username: value, contactEmail: value }) // Sync email with username
    } else if (name === 'contactEmail') {
      setFormData({ ...formData, contactEmail: value, username: value }) // Sync username with email
    } else {
      setFormData({ ...formData, [name]: value }) // For other fields, just update as usual
    }
  }

  const validateFields = () => {
    if (!formData.roleId) {
      showToast('User Type is required.', 'danger');
      return false;
    }

    if ([2, 3, 5].includes(formData.roleId)) {
      if (!formData.practiceId) {
        showToast('Practice is required.', 'danger');
        return false;
      }
      if (!formData.practiceLocationId) {
        showToast('Practice Location is required.', 'danger');
        return false;
      }
    }

    if (formData.roleId === 4) {
      if (!formData.monitoringCenterId) {
        showToast('Monitoring Center is required.', 'danger');
        return false;
      }
      if (!formData.monitoringCenterLocationId) {
        showToast('Monitoring Center Location is required.', 'danger');
        return false;
      }
    }
  
    if (!formData.firstname || formData.firstname.trim() === '') {
      showToast('First Name is required.', 'danger');
      return false;
    }

    if (!isValidName(formData.firstname)) {
      showToast('First Name must contain only alphabetic characters.', 'danger');
      return false;
    }

    if (formData.firstname.length > 25) {
      showToast("First Name must not exceed 25 characters", "danger");
      return false;
    }

    if (!formData.lastname || formData.lastname.trim() === '') {
      showToast('Last Name is required.', 'danger');
      return false;
    }

    if (!isValidName(formData.lastname)) {
      showToast('Last Name must contain only alphabetic characters.', 'danger');
      return false;
    }

    if (formData.lastname.length > 25) {
      showToast("Last Name must not exceed 25 characters", "danger");
      return false;
    }
    // 5. Validate remaining fields
    const remainingFields = [
      { field: 'phone', displayName: 'Phone' },
      { field: 'contactEmail', displayName: 'Contact Email' },
      { field: 'username', displayName: 'User Name' },
      { field: 'password', displayName: 'Password' }
    ];
  
    for (const { field, displayName } of remainingFields) {
      const fieldValue = formData[field];
      if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
        showToast(`${displayName} is required.`, 'danger');
        return false;
      }
    }
  
    // 6. Validate phone, email, and password formats
    if (!isValidMobileNumber(formData.phone)) {
      showToast('Please enter a valid phone number.', 'danger');
      return false;
    }
  
    if (!isValidEmail(formData.contactEmail)) {
      showToast('Please enter a valid Email.', 'danger');
      return false;
    }
  
    if (!isValidEmail(formData.username)) {
      showToast('Please enter a valid User Name.', 'danger');
      return false;
    }
  
    if (!isValidPassword(formData.password)) {
      showToast(
        'Password must be at least 8 characters long, include 1 uppercase letter, 1 number, and 1 special character.',
        'danger'
      );
      return false;
    }
  
    return true;
  };
  

  const cleanFormData = (data) => {
    return Object.fromEntries(
      Object.entries(data)
        .filter(([_, value]) => value !== '' && value !== null)
        .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]), // Trim white spaces for string values
    )
  }

  const resetForm = () => {
    setFormData(initialFormData) // Reset form data to initial values
    setUserType('')
  }
  const cancelCreate = () => {
    setIsModalVisible(false) // Close modal on cancel
    // setFormData(initialFormData);
  }
  const handleClose = () => {
    resetForm()
    onClose()
  }
  
  const handleSubmit = async () => {
    if (!validateFields()) return
    // Open confirmation modal
    setIsModalVisible(true)
  }

  const confirmCreate = async () => {
    if (!validateFields()) return

    try {
      const cleanedData = cleanFormData(formData)
      await addUsers(cleanedData)
      showToast('User created successfully', 'success')
      onUserCreated() // Notify the parent component
      onClose()
      setFormData(initialFormData)
      setUserType('')
      setIsModalVisible(false)
    } catch (error) {
      if (error.response && error.response.data) {
        const errorData = error.response.data

        if (Array.isArray(errorData.message)) {
          // Handle validation errors
          errorData.message.forEach((err) => {
            showToast(err.message, 'danger')
          })
        } else {
          // Handle general error messages
          showToast(errorData.message || 'An error occurred', 'danger')
        }
      } else {
        // Network or unexpected errors
        showToast('An unexpected error occurred', 'danger')
      }
      setIsModalVisible(false);
    }
  }
console.log(formData)
  return (
    <>
      {renderToasts}
      <CModal
        visible={isVisible}
        onClose={handleClose}
        alignment="center"
        backdrop="static"
        className={isModalVisible ? 'dimmed-modal' : ''}
      >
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
                {/* <CFormSelect required onChange={handleUserTypeChange}>
                  <option value='' disabled hidden>
                  Select one
      </option>
                  {userTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </CFormSelect> */}

                <Select
                      className="mb-3 dark-dropdown-select"
                      classNamePrefix="custom-select"
                      id="user-type-select"
                      options={userTypes.map((option) => ({
                        value: option.value,
                        label: _.startCase(option.label),
                      }))}
                      onChange={(selectedOption) => {
                        setFormData({
                          ...formData,
                          roleId: selectedOption ? selectedOption.value : '',
                        })
                      }}
                      value={userTypes.find(option => option.value === formData.roleId) || null}
                      placeholder="Select User Type"
                      isSearchable
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          maxHeight: 150,
                          overflow: 'hidden',
                        }),
                      }}
                    />

              </CCol>
            </CRow>

            {(userType === 'Practice Admin' ||
              userType === 'Physician' ||
              userType === 'Physician Assistant') && (
              <>
                <CRow className="mb-3">
                  <CCol style={{ paddingRight: '10' }}>
                    <CFormLabel>
                      Practice<span className="text-danger">*</span>
                    </CFormLabel>
                    <Select
                      id="practice-select"
                      className="mb-3 dark-dropdown-select"
                      classNamePrefix="custom-select"
                      options={practiceOptions.map((option) => ({
                        value: option.value,
                        label: _.startCase(option.label),
                      }))}
                      onChange={handlePracticeChange}
                      placeholder="Select Practice"
                      isSearchable
                      
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          maxHeight: 150,
                          overflow: 'hidden',
                        }),
                      }}
                    />
                  </CCol>
                  <CCol style={{ paddingLeft: '0' }}>
                    <CFormLabel>
                      Practice Locations<span className="text-danger">*</span>
                    </CFormLabel>
                    <Select
                      className="mb-3 dark-dropdown-select"
                      classNamePrefix="custom-select"
                      id="practice-location-select"
                      options={practiceLocationOptions.map((option) => ({
                        value: option.value,
                        label: _.startCase(option.label),
                      }))}
                      onChange={(selectedOption) => {
                        setFormData({
                          ...formData,
                          practiceLocationId: selectedOption ? selectedOption.value : '',
                        })
                      }}
                      value={practiceLocationOptions.find(option => option.value === formData.practiceLocationId) || null}
                      placeholder="Select Location"
                      isSearchable
                      isDisabled={!formData.practiceId} // Disable until a practice is selected
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          maxHeight: 150,
                          overflow: 'hidden',
                        }),
                      }}
                    />
                  </CCol>
                </CRow>
              </>
            )}

            {userType === 'Technician' && (
              <>
                <CRow className="mb-3">
                  <CCol style={{ paddingRight: '10' }}>
                    <CFormLabel>
                      Monitoring Center<span className="text-danger">*</span>
                    </CFormLabel>
                    <Select
                      id="monitoring-select"
                      options={monitoringCenterOptions.map((option) => ({
                        value: option.value,
                        label: _.startCase(option.label),
                      }))}
                      onChange={handleMonitoringCenterChange}
                      value={monitoringCenterOptions.find(option => option.value === formData.monitoringCenterLocationId) || null}
                      placeholder="Select Monitoring"
                      isSearchable
                      className="mb-3 dark-dropdown-select"
                      classNamePrefix="custom-select"
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          maxHeight: 150,
                          overflow: 'hidden',
                        }),
                      }}
                    />
                  </CCol>
                  <CCol style={{ paddingLeft: '0' }}>
                    <CFormLabel>
                      Monitoring Center Location<span className="text-danger">*</span>
                    </CFormLabel>
                    <Select
                      className="mb-3 dark-dropdown-select"
                      classNamePrefix="custom-select"
                      id="monitoring-location-select"
                      options={monitoringCenterLocationOptions.map((option) => ({
                        value: option.value,
                        label: _.startCase(option.label),
                      }))}
                      onChange={(selectedOption) => {
                        setFormData({
                          ...formData,
                          monitoringCenterLocationId: selectedOption ? selectedOption.value : '',
                        })
                      }}
                      placeholder="Select Location"
                      isSearchable
                      isDisabled={!formData.monitoringCenterId} // Disable until a monitoring location is selected
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          maxHeight: 150,
                          overflow: 'hidden',
                        }),
                      }}
                    />
                  </CCol>
                </CRow>
              </>
            )}

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>First Name<span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="firstname" value={formData.firstname || ''}  onChange={handleInputChange} />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Last Name<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput required name="lastname" onChange={handleInputChange} />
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
                      setFormData({ ...formData, phone: value })
                    }}
                    enableSearch={true} // Allows searching for country by name
                    countryCodeEditable={false} // Disables editing the dial code
                    className="PhoneInput"
                  />
                </div>
              </CCol>
              <CCol xs={6} style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Email ID<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  type="email"
                  required
                  name="contactEmail"
                  onChange={handleInputChange}
                  value={formData.contactEmail}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol xs={6} style={{ paddingRight: '10' }}>
                <CFormLabel>
                  User Name<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  name="username"
                  onChange={handleInputChange}
                  value={formData.username}
                  disabled
                />
              </CCol>
              <CCol xs={6} style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Password<span className="text-danger">*</span>
                </CFormLabel>
                {/* <CFormInput type="password" required name="password"
                 onChange={handleInputChange} /> */}
                <CInputGroup>
                  <CFormInput
                    type={passwordVisible ? 'text' : 'password'} // Toggle between text and password
                    placeholder="Password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange} // Update password state
                  />
                  <CInputGroupText
                    onClick={() => setPasswordVisible((prev) => !prev)} // Toggle visibility state
                    style={{ cursor: 'pointer' }}
                  >
                    {passwordVisible ? (
                      <Eye size={20} strokeWidth={1.5} /> // Change to an unlocked lock icon
                    ) : (
                      <EyeOff size={20} strokeWidth={1.5} /> // Change to a locked lock icon
                    )}
                  </CInputGroupText>
                </CInputGroup>
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton
            color="white"
            style={{ width: '150px', border: '1px solid black' }}
            onClick={handleClose}
          >
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '150px' }} onClick={handleSubmit}>
            Confirm
          </CButton>
          {/* {renderToasts} */}
        </CModalFooter>
      </CModal>
      <CreateModel
        isVisible={isModalVisible}
        onClose={cancelCreate}
        confirmCreate={confirmCreate}
        cancelCreate={cancelCreate}
        text="Are you sure you want to create the user?"
      />
    </>
  )
}

export default AddUserModal
