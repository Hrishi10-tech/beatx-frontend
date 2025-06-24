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
import React, { useState, useEffect } from 'react'
import PhoneInput from 'react-phone-input-2'
import Select from 'react-select'

import EditModel from 'src/components/models/Edit.js'
import {
  getPracticeList,
  editPracticeLocation,
  getCountries,
  getZipCodeDetails,
} from 'src/service/admin.js'
import useToast from 'src/utils/toast.js'
import 'react-phone-input-2/lib/style.css'
import { isValidName, isValidEmail } from 'src/utils/verifiers.js'

const EditPracticeModal = ({ isVisible, onClose, practiceLocationId, onPracticeUpdated }) => {
  const { showToast, renderToasts } = useToast()
  const [countriesOptions, setCountriesOptions] = useState([])
  const initialFormData = {
    practiceName: '',
    practiceId: null,
    practiceLocationId: null,
    practiceLocationName: '',
    primaryContactName: '',
    emailId: '',
    primaryContactPhone: '',
    address1: '',
    pincode: '',
    country: '',
    state: '',
    city: '',
  }
  const [formData, setFormData] = useState(initialFormData)
  const [originalData, setOriginalData] = useState(initialFormData)
  const [isModalVisible, setIsModalVisible] = useState(false)

  const fetchUserData = async () => {
    const response = await getPracticeList({ practiceLocationId })
    const fetchedData = {
      ...formData,
      practiceName: response.resData[0].practiceName || '',
      practiceId: response.resData[0].practiceId || null,
      practiceLocationId: response.resData[0].practiceLocationId || null,
      practiceLocationName: response.resData[0].practiceLocationName || '',
      primaryContactName: response.resData[0].primaryContactName || '',
      emailId: response.resData[0].emailId || '',
      primaryContactPhone: response.resData[0].primaryContactPhone || '',
      address1: response.resData[0].address1 || '',
      pincode: response.resData[0].pincode || '',
      country: response.resData[0].country || '',
      state: response.resData[0].state || '',
      city: response.resData[0].city || '',
    }
    setFormData(fetchedData)
    setOriginalData(fetchedData)
  }

  useEffect(() => {
    if (isVisible && practiceLocationId) {
      fetchUserData()
      fetchCountries()
    }
  }, [isVisible, practiceLocationId])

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
  useEffect(() => {
    // Find the country in the options based on the initial country in formData
    const selectedCountry = countriesOptions.find((option) => option.value === formData.country)

    // If a country is found, update the isoCode accordingly
    if (selectedCountry) {
      setFormData((prev) => ({
        ...prev,
        isoCode: selectedCountry.isoCode,
      }))
      setOriginalData((prev) => ({
        ...prev,
        isoCode: selectedCountry.isoCode,
      }))
    }
  }, [formData.country, countriesOptions])
  const handleCountryChange = (selectedCountry) => {
    const isoCode = selectedCountry?.isoCode || ''
    setFormData((prev) => ({
      ...prev,
      country: selectedCountry?.value || '',
      isoCode,
      pincode: '',
      state: '',
      city: '',
    }))
  }

  const handleZipChange = async () => {
    const { isoCode, pincode } = formData

    if (isoCode && pincode) {
      try {
        const response = await getZipCodeDetails(pincode, isoCode)
        const { state, city } = response
        setFormData((prev) => ({ ...prev, state, city }))
      } catch (error) {
        // Check if the error response has a message and show it as a toast
        if (error.response && error.response.data && error.response.data.message) {
          showToast(error.response.data.message, 'danger') // Show error message from response
        } else {
          showToast('An error occurred while fetching location details.', 'danger')
        }
        setFormData((prev) => ({
          ...prev,
          state: '',
          city: '',
          pincode: '',
        }))
      }
    }
  }
  const validateFields = () => {
    const requiredFields = [
      { field: 'practiceName', displayName: 'Practice Name' },
      { field: 'practiceLocationName', displayName: 'Practice Location Name' },
      { field: 'primaryContactName', displayName: 'Primary Contact Name' },
      { field: 'emailId', displayName: 'Primary Contact Email ' },
      { field: 'address1', displayName: 'Address1' },
      { field: 'state', displayName: 'State' },
      { field: 'country', displayName: 'Country' },
      { field: 'city', displayName: 'City' },
      { field: 'pincode', displayName: 'Zip Code' },
    ]

    for (const { field, displayName } of requiredFields) {
      const fieldValue = formData[field]

      // If field is empty (string or undefined/null), show required error
      if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
        showToast(`${displayName} is required.`, 'danger')
        return false
      }
    }

    if (!isValidName(formData.practiceName)) {
      showToast('Practice Name must contain only alphabetic characters', 'danger')
      return false
    }

    if (formData.practiceName.length > 25) {
      showToast('Practice Name must not exceed 25 characters', 'danger')
      return false
    }

    if (!isValidName(formData.practiceLocationName)) {
      showToast('Practice Location  Name must contain only alphabetic characters', 'danger')
      return false
    }

    if (formData.practiceLocationName.length > 25) {
      showToast('Practice Location Name must not exceed 25 characters', 'danger')
      return false
    }

    if (!isValidName(formData.primaryContactName)) {
      showToast('Primary Contact Name must contain only alphabetic characters', 'danger')
      return false
    }

    if (formData.primaryContactName.length > 25) {
      showToast('Primary Contact Name must not exceed 25 characters', 'danger')
      return false
    }

    if (!isValidEmail(formData.emailId)) {
      showToast('Please enter a valid Primary Contact Email.', 'danger')
      return false
    }

    return true
  }
  const handleSubmit = async () => {
    if (!validateFields()) return
    if (JSON.stringify(formData) === JSON.stringify(originalData)) {
      showToast('No data has been edited', 'danger') // Display warning toast
      return
    }
    // Open confirmation modal
    setIsModalVisible(true)
  }
  const confirmEdit = async () => {
    if (!validateFields()) return
    try {
      const cleanedData = cleanFormData(formData)
      await editPracticeLocation(cleanedData)
      showToast('Practice Location updated successfully', 'success')
      onPracticeUpdated() // Notify the parent component
      onClose()
      setFormData(initialFormData)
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
    }
  }

  const cancelEdit = () => {
    setIsModalVisible(false) // Close modal on cancel
    // setFormData(initialFormData);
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
          <h5 className="modal-title">Edit User</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Practice<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.practiceName}
                  name="practiceName"
                  onChange={handleInputChange}
                />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Practice Location<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.practiceLocationName}
                  name="practiceLocationName"
                  onChange={handleInputChange}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Primary Contact Name<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.primaryContactName}
                  name="primaryContactName"
                  onChange={handleInputChange}
                />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Primary Contact Email<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.emailId}
                  name="emailId"
                  onChange={handleInputChange}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Primary Contact Number<span className="text-danger">*</span>
                </CFormLabel>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneInput
                    name="primaryContactPhone"
                    value={formData.primaryContactPhone}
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
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  Address 1<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  name="address1"
                  value={formData.address1}
                  onChange={handleInputChange}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  Country<span className="text-danger">*</span>
                </CFormLabel>
                <Select
                  id="country"
                  options={countriesOptions.map((option) => ({
                    value: option.value,
                    label: option.label,
                    isoCode: option.isoCode,
                  }))}
                  value={countriesOptions.find((option) => option.value === formData.country)}
                  onChange={handleCountryChange}
                  placeholder="Select Location"
                  className="mb-3 dark-dropdown-select"
                  classNamePrefix="custom-select"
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
                  Pin Code<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  onBlur={handleZipChange}
                  maxLength={6} // Limit to 6 characters
                  disabled={!formData.country} // Disable if country is not selected
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol style={{ paddingRight: '10' }}>
                <CFormLabel>
                  State<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.state}
                  name="state"
                  onChange={handleInputChange}
                  disabled
                />
              </CCol>
              <CCol style={{ paddingLeft: '0' }}>
                <CFormLabel>
                  City<span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  required
                  value={formData.city}
                  name="city"
                  onChange={handleInputChange}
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

      <EditModel
        isVisible={isModalVisible}
        onClose={cancelEdit}
        confirmEdit={confirmEdit}
        cancelEdit={cancelEdit}
        text="Are you sure you want to edit the practice location details?"
      />
    </>
  )
}

export default EditPracticeModal
