import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CForm,
  CFormInput,
  CRow,
  CCol,
  CFormLabel,
} from '@coreui/react-pro'
import { debounce } from 'lodash'
import React, { useState, useEffect } from 'react'
import PhoneInput from 'react-phone-input-2'
import Select from 'react-select'

import CreateModel from 'src/components/models/Create.js'
import { getPractice, addPractice, getCountries, getZipCodeDetails } from 'src/service/admin.js'
import useToast from 'src/utils/toast.js'
import 'react-phone-input-2/lib/style.css'
import { isValidName, isValidMobileNumber, isValidEmail } from 'src/utils/verifiers.js'

const AddPracticeModal = ({ isVisible, onClose, onPracticeCreated }) => {
  const [practiceOptions, setPracticeOptions] = useState([])
  const [countriesOptions, setCountriesOptions] = useState([])
  const { showToast, renderToasts } = useToast()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isZipEnabled, setIsZipEnabled] = useState(false)
  const initialFormData = {
    name: '',
    phone: '',
    primaryContactPhone: '',
    secondaryContactPhone: '',
    primaryContactName: '',
    secondaryContactName: '',
    primaryContactEmail: '',
    secondaryContactEmail: '',
    address1: '',
    address2: '',
    state: '',
    city: '',
    country: '',
    zipcode: null,
    practiceId: null,
    practiceName: '',
    isAddingPractice: false,
    isoCode: '',
  }

  const [formData, setFormData] = useState(initialFormData)

  const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions([
      { label: 'Add Practice', value: 'addPractice' },
      ...response.map((practice) => ({ label: practice.name, value: practice.id })),
    ])
  }

  const fetchCountries = async () => {
    const response = await getCountries()
    setCountriesOptions([
      ...response.map((practice) => ({
        label: practice.name,
        value: practice.name,
        isoCode: practice.isoCode,
      })),
    ])
  }

  // Debounced function that will be called when the Zip Code input loses focus
  const handleZipChange = debounce(async () => {
    const { isoCode, zipcode, country } = formData

    if (country && zipcode && isoCode) {
      try {
        const response = await getZipCodeDetails(zipcode, isoCode)
        const { state, city } = response
        setFormData((prev) => ({ ...prev, state, city }))
      } catch (error) {
        if (error.response && error.response.data && error.response.data.message) {
          showToast(error.response.data.message, 'danger')
        } else {
          showToast('An error occurred while fetching location details.', 'danger')
        }
        setFormData((prev) => ({ ...prev, state: '', city: '', zipcode: null }))
      }
    }
  }, 10) // Adjust debounce delay (500ms) for optimal performance

  useEffect(() => {
    fetchPractices()
    fetchCountries()
  }, [])

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const cleanFormData = (data) => {
    return Object.fromEntries(
      Object.entries(data)
        .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
        .filter(([, value]) => value !== '' && value !== null), // Remove empty strings and null
    )
  }

  const cancelCreate = () => {
    setIsModalVisible(false) // Close modal on cancel
    // setFormData(initialFormData);
  }
  const validateFields = () => {
    // Additional validation for Practice Name when PracticeId is missing
    if (!formData.practiceId && !formData.practiceName.trim()) {
      showToast('Either Practice or Practice Name is required.', 'danger')
      return false
    }
    const requiredFields = [
      { field: 'name', displayName: 'Practice Location Name' },
      { field: 'phone', displayName: 'Contact Number' },
      { field: 'primaryContactPhone', displayName: 'Primary Contact Phone' },
      { field: 'primaryContactName', displayName: 'Primary Contact Name' },
      { field: 'primaryContactEmail', displayName: 'Primary Contact Email ' },
      { field: 'address1', displayName: 'Address1' },
      { field: 'state', displayName: 'State' },
      { field: 'country', displayName: 'Country' },
      { field: 'city', displayName: 'City' },
      { field: 'zipcode', displayName: 'Zip Code' },
    ]

    for (const { field, displayName } of requiredFields) {
      const fieldValue = formData[field]

      // If field is empty (string or undefined/null), show required error
      if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
        showToast(`${displayName} is required.`, 'danger')
        return false
      }
    }
    if (formData.practiceName && !isValidName(formData.practiceName)) {
      showToast('Practice Name must contain only alphabetic characters and spaces.', 'danger')
      return false
    }

    if (formData.practiceName && formData.practiceName.length > 25) {
      showToast('Practice Name must not exceed 25 characters', 'danger')
      return false
    }

    if (!isValidName(formData.name)) {
      showToast(
        'Practice Location Name must contain only alphabetic characters and spaces',
        'danger',
      )
      return false
    }

    if (formData.name.length > 25) {
      showToast('Practice Location Name must not exceed 25 characters', 'danger')
      return false
    }

    if (
      formData.practiceName &&
      formData.name &&
      formData.practiceName.trim().toLowerCase() === formData.name.trim().toLowerCase()
    ) {
      showToast('Practice Name and Practice Location Name must be different.', 'danger')
      return false
    }

    if (!isValidMobileNumber(formData.phone)) {
      showToast('Please enter a valid phone number.', 'danger')
      return false
    }

    if (!isValidName(formData.primaryContactName)) {
      showToast('Primary Contact Name must contain only alphabetic characters and spaces', 'danger')
      return false
    }

    if (formData.primaryContactName.length > 25) {
      showToast('Primary Contact Name must not exceed 25 characters', 'danger')
      return false
    }

    if (!isValidMobileNumber(formData.primaryContactPhone)) {
      showToast('Please enter a valid Primary phone number.', 'danger')
      return false
    }

    if (
      formData.phone &&
      formData.primaryContactPhone &&
      formData.phone.trim() === formData.primaryContactPhone.trim()
    ) {
      showToast('Contact Number and Primary Contact Phone must be different.', 'danger')
      return false
    }

    if (formData.secondaryContactName) {
      const trimmedName = formData.secondaryContactName.trim()

      if (trimmedName === '') {
        formData.secondaryContactName = '' // Reset to prevent leading/trailing spaces
      } else if (!isValidName(trimmedName)) {
        showToast(
          'Secondary Contact Name must contain only alphabetic characters and spaces',
          'danger',
        )
        return false
      }
      if (formData.secondaryContactName.length > 25) {
        showToast('Secondary Contact Name must not exceed 25 characters', 'danger')
        return false
      }
    }

    if (
      formData.primaryContactName &&
      formData.secondaryContactName &&
      formData.primaryContactName.trim().toLowerCase() ===
        formData.secondaryContactName.trim().toLowerCase()
    ) {
      showToast('Primary Contact Name and Secondary Contact Name must be different.', 'danger')
      return false
    }

    if (formData.secondaryContactPhone && !isValidMobileNumber(formData.secondaryContactPhone)) {
      showToast('Please enter a valid Secondary Contact Phone number.', 'danger')
      return false
    }

    if (
      formData.phone &&
      formData.secondaryContactPhone &&
      formData.phone.trim() === formData.secondaryContactPhone.trim()
    ) {
      showToast('Contact Number and Secondary Contact Phone must be different.', 'danger')
      return false
    }

    if (
      formData.primaryContactPhone &&
      formData.secondaryContactPhone &&
      formData.primaryContactPhone.trim() === formData.secondaryContactPhone.trim()
    ) {
      showToast('Primary Contact Phone and Secondary Contact Phone must be different.', 'danger')
      return false
    }

    if (!isValidEmail(formData.primaryContactEmail)) {
      showToast('Please enter a valid Primary Contact Email.', 'danger')
      return false
    }

    if (formData.secondaryContactEmail) {
      const trimmedName = formData.secondaryContactEmail.trim()

      if (trimmedName === '') {
        formData.secondaryContactEmail = '' // Reset to prevent leading/trailing spaces
      } else if (!isValidEmail(trimmedName)) {
        showToast('Please enter a valid Secondary Contact Email.', 'danger')
        return false
      }
    }

    if (
      formData.primaryContactEmail &&
      formData.secondaryContactEmail &&
      formData.primaryContactEmail.trim().toLowerCase() ===
        formData.secondaryContactEmail.trim().toLowerCase()
    ) {
      showToast('Primary Contact Email and Secondary Contact Email must be different.', 'danger')
      return false
    }

    if (
      formData.address1 &&
      formData.address2 &&
      formData.address1.trim().toLowerCase() === formData.address2.trim().toLowerCase()
    ) {
      showToast('Address1 and Address2 must be different.', 'danger')
      return false
    }
    return true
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
      await addPractice(cleanedData)
      fetchPractices()
      onPracticeCreated()
      showToast('Practice created successfully', 'success')
      setIsModalVisible(false)
      onClose()
      setFormData(initialFormData)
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
    }
  }
  const resetForm = () => {
    setFormData(initialFormData) // Reset form data to initial values
  }
  const handleClose = () => {
    resetForm()
    onClose()
  }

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
          <h5 className="modal-title">Add New Practice</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="mb-3">
              <CCol>
                <CFormLabel className="c-form-label">
                  Practice <span className="text-danger">*</span>
                </CFormLabel>
                <Select
                  id="add-practice-select"
                  options={practiceOptions.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  onChange={(selectedOption) => {
                    if (selectedOption.value === 'addPractice') {
                      setFormData({ ...formData, practiceId: null, isAddingPractice: true })
                    } else {
                      setFormData({
                        ...formData,
                        practiceId: selectedOption.value,
                        isAddingPractice: false,
                      })
                    }
                  }}
                  placeholder="Select Location"
                  isSearchable
                  getOptionLabel={(e) =>
                    // Check if the label is 'Add Practice' and apply custom styling
                    e.value === 'addPractice' ? (
                      <span style={{ fontWeight: 'bold', color: 'gray', fontSize: '14px' }}>
                        {e.label}
                      </span> // Adjust the color as needed
                    ) : (
                      e.label
                    )
                  }
                  styles={{
                    menuList: (provided) => ({
                      ...provided,
                      maxHeight: '140px', // ~4 items * 40px each
                      overflowY: 'auto',
                    }),
                  }}
                  className="mb-3 dark-dropdown-select"
                  classNamePrefix="custom-select"
                />
              </CCol>
            </CRow>
            {formData.isAddingPractice && (
              <CRow className="mb-3">
                <CCol>
                  <CFormLabel>
                    Enter Practice Name <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    required
                    name="practiceName"
                    value={formData.practiceName || ''}
                    onChange={(e) => setFormData({ ...formData, practiceName: e.target.value })}
                    placeholder="Enter new practice name"
                  />
                </CCol>
              </CRow>
            )}
            <hr style={{ border: '1px solid #ccc', margin: '20px 0' }} />
            <CFormLabel className="c-form-label">Location</CFormLabel>
            <CRow className="mb-3" style={{ alignItems: 'center' }}>
              <CCol xs={6} style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Location Name <span className="text-danger ">*</span>
                </CFormLabel>
                <CFormInput required name="name" onChange={handleInputChange} />
              </CCol>
              <CCol xs={6} style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Contact Number <span className="text-danger">*</span>
                </CFormLabel>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneInput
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
            </CRow>

            <CRow className="mb-3" style={{ alignItems: 'center' }}>
              <CCol xs={6} style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Primary Contact Name <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput required name="primaryContactName" onChange={handleInputChange} />
              </CCol>
              <CCol xs={6} className="phone-input-container" style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Primary Contact Phone <span className="text-danger">*</span>
                </CFormLabel>
                {/* <div style={{ display: 'flex', alignItems: 'center' }}> */}
                <PhoneInput
                  name="primaryContactPhone"
                  value={formData.primaryContactPhone}
                  onChange={(value) => {
                    // value is the phone number string from PhoneInput
                    setFormData({ ...formData, primaryContactPhone: value })
                  }}
                  enableSearch={true} // Allows searching for country by name
                  countryCodeEditable={false} // Disables editing the dial code
                  className="PhoneInput"
                  style={{
                    width: '100%', // Ensures the PhoneInput takes up the full width of its container
                  }}
                />
                {/* </div> */}
              </CCol>
            </CRow>

            <CRow className="mb-3" style={{ alignItems: 'center' }}>
              <CCol xs={6} style={{ paddingRight: '10' }}>
                <CFormLabel>Secondary Contact Name </CFormLabel>
                <CFormInput name="secondaryContactName" onChange={handleInputChange} />
              </CCol>
              <CCol xs={6} style={{ paddingLeft: '0' }}>
                <CFormLabel>Secondary Contact Phone</CFormLabel>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneInput
                    name="secondaryContactPhone"
                    value={formData.secondaryContactPhone}
                    onChange={(value) => {
                      // value is the phone number string from PhoneInput
                      setFormData({ ...formData, secondaryContactPhone: value })
                    }}
                    enableSearch={true} // Allows searching for country by name
                    preferredCountries={['us', 'in', 'gb']} // Moves preferred countries to the top
                    countryCodeEditable={false} // Disables editing the dial code
                    className="PhoneInput"
                  />
                </div>
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Primary Contact Email <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput required name="primaryContactEmail" onChange={handleInputChange} />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>Secondary Contact Email </CFormLabel>
                <CFormInput name="secondaryContactEmail" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Address1 <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput required name="address1" onChange={handleInputChange} />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>Address2 </CFormLabel>
                <CFormInput name="address2" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                {/* <CFormLabel>Country <span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="country" onChange={handleInputChange} /> */}

                <CFormLabel>
                  Country <span className="text-danger">*</span>
                </CFormLabel>
                <Select
                  className="mb-3 dark-dropdown-select"
                  classNamePrefix="custom-select"
                  id="country"
                  options={countriesOptions.map((option) => ({
                    value: option.value,
                    label: option.label,
                    isoCode: option.isoCode,
                  }))}
                  onChange={(selectedOption) => {
                    setFormData({
                      ...formData,
                      country: selectedOption.value,
                      isoCode: selectedOption.isoCode,
                      zipcode: '',
                      city: '',
                      state: '',
                    })
                    setIsZipEnabled(true)
                  }}
                  placeholder="Select Location"
                  isSearchable
                  styles={{
                    menuList: (provided) => ({
                      ...provided,
                      maxHeight: '140px', // ~4 items * 40px each
                      overflowY: 'auto',
                    }),
                  }}
                />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Zip Code <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  disabled={!isZipEnabled} // Disable until a country is selected
                  maxLength={6}
                  name="zipcode"
                  value={formData.zipcode}
                  onChange={handleInputChange}
                  onBlur={handleZipChange}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  City <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  name="city"
                  onChange={handleInputChange}
                  value={formData.city}
                  key={formData.city}
                  disabled
                />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  State <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  name="state"
                  onChange={handleInputChange}
                  value={formData.state}
                  key={formData.state}
                  disabled
                />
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
        text="Are you sure you want to create the Practice Location?"
      />
    </>
  )
}

export default AddPracticeModal
