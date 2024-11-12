import React, { useState, useEffect } from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton, CForm, CFormInput, CFormSelect, CRow, CCol, CFormLabel } from '@coreui/react-pro'
import { getPractice, addPractice } from 'src/service/admin.js'
import useToast from 'src/utils/toast.js';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const AddPracticeModal = ({ isVisible, onClose,fetchPracticesList}) => {
  const [practiceOptions, setPracticeOptions] = useState([])
  const { showToast, renderToasts } = useToast();
  const initialFormData={
    name:'',
    phone:'',
    primaryContactPhone:'',
    secondaryContactPhone:'',
    primaryContactName:'',
    secondaryContactName:'',
    primaryContactEmail:'',
    secondaryContactEmail:'',
    address1:'',
    address2:'',
    state:'',
    city:'',
    country:'',
    zipcode:'',
    practiceId:null
  }
  const [formData, setFormData] = useState(initialFormData)

  const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions([
      { label: 'Add Practice', value: null },
      ...response.map(practice => ({ label: practice.name, value: practice.id }))
    ])
  }

  useEffect(() => {
    fetchPractices()
  }, [])


  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const validateFields = () => {
    const requiredFields = ['name', 'phone', 'primaryContactPhone', 'primaryContactName', 'primaryContactEmail', 'address1', 'state','country','city','zipcode']
    for (const field of requiredFields) {
      if (!formData[field]) {
        alert(`${field} is required.`)
        return false
      }
    }
    return true
  }
  const cleanFormData = (data) => {
    return Object.fromEntries(Object.entries(data).filter(([_, value]) => value !== '' && value !== null));
  };
  
  const handleSubmit = async () => {
    if (!validateFields()) return

    try {
      const cleanedData = cleanFormData(formData);
      await addPractice(cleanedData)
      fetchPracticesList()
      fetchPractices()
      showToast('Practice created successfully');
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

  return (
    <>
      {renderToasts()}
      <CModal visible={isVisible} onClose={onClose} alignment="center" size="md">
        <CModalHeader className="border-0">
          <h5 className="modal-title">Add New Practice</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="mb-3">
              <CCol>
                <CFormLabel> 
                  Practice <span className="text-danger">*</span>
                </CFormLabel>
                <CFormSelect required value={formData.practiceId}   onChange={(e) => {
        const selectedValue = e.target.value; // Get the selected value from the event
        setFormData({ ...formData, practiceId: selectedValue }); // Update the formData
      }}
    >
                      {practiceOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </CFormSelect>
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>Name <span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="name" onChange={handleInputChange} />
              </CCol>
              <CCol>
              <CFormLabel>
               Contact Number <span className="text-danger">*</span>
              </CFormLabel>
              <div style={{ display: 'flex', alignItems: 'center' }}>
              <PhoneInput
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
            </CRow>

            <CRow className="mb-3">
            <CCol>
            <CFormLabel>
              Primary Contact Phone <span className="text-danger">*</span>
              </CFormLabel>
              <div style={{ display: 'flex', alignItems: 'center' }}>
              <PhoneInput
                 name="primaryContactPhone"
                 value={formData.primaryContactPhone}
                 onChange={(value) => {
                    // value is the phone number string from PhoneInput
                    setFormData({ ...formData, primaryContactPhone: value });
                  }}
                 enableSearch={true} // Allows searching for country by name
                 preferredCountries={['us', 'in', 'gb']} // Moves preferred countries to the top
                 countryCodeEditable={false} // Disables editing the dial code
             />
            </div>
            </CCol>
              <CCol>
              <CFormLabel>
              Secondary Contact Phone
              </CFormLabel>
              <div style={{ display: 'flex', alignItems: 'center' }}>
              <PhoneInput
                 name="secondaryContactPhone"
                 value={formData.secondaryContactPhone}
                 onChange={(value) => {
                    // value is the phone number string from PhoneInput
                    setFormData({ ...formData, secondaryContactPhone: value });
                  }}
                 enableSearch={true} // Allows searching for country by name
                 preferredCountries={['us', 'in', 'gb']} // Moves preferred countries to the top
                 countryCodeEditable={false} // Disables editing the dial code
             />
            </div>
              </CCol>
            </CRow>

            <CRow className="mb-3">
            <CCol>
              <CFormLabel>Primary Contact Name <span className="text-danger">*</span></CFormLabel>
              <CFormInput  required name="primaryContactName" onChange={handleInputChange} />
            </CCol>
              <CCol>
                <CFormLabel>Secondary Contact Name </CFormLabel>
                <CFormInput  name="secondaryContactName" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
            <CCol>
              <CFormLabel>Primary Contact Email <span className="text-danger">*</span></CFormLabel>
              <CFormInput  required name="primaryContactEmail" onChange={handleInputChange} />
            </CCol>
              <CCol>
                <CFormLabel>Secondary Contact Email </CFormLabel>
                <CFormInput   name="secondaryContactEmail" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
            <CCol>
              <CFormLabel>Address1 <span className="text-danger">*</span></CFormLabel>
              <CFormInput  required name="address1" onChange={handleInputChange} />
            </CCol>
              <CCol>
                <CFormLabel>Address2 </CFormLabel>
                <CFormInput   name="address2" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>City <span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="city" onChange={handleInputChange} />
              </CCol>
              <CCol>
                <CFormLabel>State <span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="state" onChange={handleInputChange} />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>Country <span className="text-danger">*</span></CFormLabel>
                <CFormInput required name="country" onChange={handleInputChange} />
              </CCol>
              <CCol>
                <CFormLabel>Zip Code <span className="text-danger">*</span></CFormLabel>
                <CFormInput  required name="zipcode" onChange={handleInputChange} />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton color="white" style={{ width: '150px', border: '1px solid black' }} onClick={onClose}>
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

export default AddPracticeModal
