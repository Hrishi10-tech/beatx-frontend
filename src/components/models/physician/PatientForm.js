import React, { useState, useEffect } from 'react';
import {
    CRow,
    CCol,
    CFormInput,
    CFormSelect,
    CFormCheck,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CFormLabel,
    CForm
} from '@coreui/react-pro';
import { getCountries, getZipCodeDetails } from '../../../service/admin';
import PhoneInput from 'react-phone-input-2'
import { isValidEmail, isValidName } from '../../../utils/verifiers';
import { isValidPhoneNumber } from 'libphonenumber-js';

const PatientForm = ({ data, onChange, onCancel, onNext, practiceInfo, phyAssistants }) => {
    const [formData, setFormData] = useState(data);
    const [errors, setErrors] = useState({});
    const [countriesOptions, setCountriesOptions] = useState([]);
    const [fetchedState, setFetchedState] = useState(''); 
    const [fetchedCity, setFetchedCity] = useState('');
    const [isZipEnabled, setIsZipEnabled] = useState(false);
    const [insuranceErrors, setInsuranceErrors] = useState([]);
    const [selectedCountryIsoCode, setSelectedCountryIsoCode] = useState('');

    useEffect(() => {
        setFormData(data);
    }, [data]);

    const fetchCountries = async () => {
      try {
          const response = await getCountries();
          setCountriesOptions([
              ...response.map((country) => ({
                  label: country.name,
                  value: country.name,
                  isoCode: country.isoCode,
              })),
          ]);
      } catch (error) {
          console.error('Error fetching countries:', error);
      }
    };

    useEffect(() => {
        fetchCountries();
    }, []);

    const handlePincodeBlur = async () => {
        const { pincode } = formData;
        if (pincode && selectedCountryIsoCode) {
            try {
                const response = await getZipCodeDetails(pincode, selectedCountryIsoCode);
                const { state, city } = response;
                setFetchedState(state);
                setFetchedCity(city);
                setFormData(prev => ({
                    ...prev,
                    state: state,
                    districtCity: city
                }));
                if (errors.pincode) {
                    setErrors(prev => ({ ...prev, pincode: '' }));
                }
            } catch (error) {
                setFetchedState('');
                setFetchedCity('');
                setFormData(prev => ({
                    ...prev,
                    state: '',
                    districtCity: ''
                }));
                if (error.response && error.response.data && error.response.data.message) {
                    setErrors(prev => ({
                        ...prev,
                        pincode: error.response.data.message,
                    }));
                } else {
                    setErrors(prev => ({
                        ...prev,
                        pincode: 'Invalid pincode or unable to fetch location details.',
                    }));
                }
            }
        }
    };

    const validateNameField = (value, fieldLabel) => {
      const trimmedValue = value.trim();
      if (!value.trim()) {
        return `${fieldLabel} is required`;
      } else if (!isValidName(value)) {
        return `${fieldLabel} should contain only letters and spaces`;
      } else if (trimmedValue.length > 25) {
        return `${fieldLabel} must be less than 25 characters`;
      }
      return null
    }  

    const validateForm = () => {
      const newErrors = {};
  
      // Single configuration object for all validations
      const validationRules = {
          firstName: { required: true, trim: true, nameValidation: true, displayName: 'First Name' },
          lastName: { required: true, nameValidation: true, displayName: 'Last Name' },
          middleName: { required: false, nameValidation: true, message: 'Middle Name should contain only letters and spaces' },
          title: { required: true, message: 'Title is required' },
          gender: { required: true, message: 'Gender is required' },
          dateOfBirth: { required: true, dateValidation: true, message: 'Date of Birth is required' },
          emailId: { required: true, trim: true, emailValidation: true, message: 'Email ID is required' },
          mobile1: { required: true, trim: true, mobileValidation: true, message: 'Mobile 1 is required' },
          mobile2: { required: false, mobileValidation: true },
          prefLanguage: { required: true, message: 'Preferred Language is required' },
          street1: { required: true, trim: true, streetValidation: true, message: 'Street 1 is required' },
          street2: { required: true, trim: true, streetValidation: true, message: 'Street 2 is required' },
          districtCity: { required: true, trim: true, message: 'District/City is required' },
          pincode: { required: true, trim: true, message: 'Pincode is required' },
          state: { required: true, message: 'State is required' },
          country: { required: true, message: 'Country is required' },
          reasonforTest: { required: true, trim: true, message: 'Reason for Test is required' },
          symptoms: { required: true, trim: true, nameValidation: true, message: 'Symptoms are required' },
          alert: { required: true, trim: true, nameValidation: true, message: 'Alert is required' },
          reportType: { required: true, message: 'Report Type is required' },
          physicianAssistant: { required: true, trim: true, message: 'Physician Assistant is required' }
      };
  
      Object.entries(validationRules).forEach(([fieldName, rules]) => {
          const value = formData[fieldName];
          
          if (rules.required) {
              const isEmpty = rules.trim ? !value?.trim() : !value;
              if (isEmpty) {
                  newErrors[fieldName] = rules.message || `${rules.displayName || fieldName} is required`;
                  return; 
              }
          }
          if (!value || (rules.trim && !value.trim())) return;
          if (rules.nameValidation) {
              if (rules.displayName) {
                  const nameError = validateNameField(value, rules.displayName);
                  if (nameError) newErrors[fieldName] = nameError;
              } else if (!isValidName(value)) {
                  newErrors[fieldName] = rules.message || `${fieldName} should contain only letters and spaces`;
              }
          }
          if (rules.emailValidation && !isValidEmail(value)) {
              newErrors[fieldName] = 'Please enter a valid email address';
          }
          if (rules.mobileValidation && (rules.required || /\d/.test(value))) {
              const digitsOnly = value.replace(/\D/g, '');
              const last10 = digitsOnly.slice(-10);
              if (last10.length !== 10) {
                  newErrors[fieldName] = 'Mobile number must be 10 digits';
              }
          }
          if (rules.streetValidation && value.trim() && !/^[A-Za-z0-9\s]+$/.test(value.trim())) {
              newErrors[fieldName] = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} should contain only letters and spaces`;
          }
          if (rules.dateValidation) {
              const today = new Date();
              const birthDate = new Date(value);
              if (birthDate > today) {
                  newErrors[fieldName] = 'Date of birth cannot be in the future';
              }
          }
      });

      const insuranceValidationErrors = [];
      let hasInsuranceErrors = false;
      
      if (formData.insuranceData && formData.insuranceData.length > 0) {
          formData.insuranceData.forEach((insurance, index) => {
              const errors = {};
              
              // Check if any field in this insurance entry has data
              const hasAnyData = insurance.name?.trim() || 
                                insurance.policyNumber?.trim() || 
                                insurance.carrierName1?.trim() || 
                                insurance.carrierName2?.trim() || 
                                insurance.groupId1?.trim() || 
                                insurance.groupId2?.trim() || 
                                insurance.expDate?.trim();
              
              // If any field has data, validate mandatory fields
              if (hasAnyData) {
                  if (!insurance.name?.trim()) {
                      errors.name = 'Insurance name is required when insurance information is provided';
                      hasInsuranceErrors = true;
                  }
                  
                  if (!insurance.policyNumber?.trim()) {
                      errors.policyNumber = 'Policy number is required when insurance information is provided';
                      hasInsuranceErrors = true;
                  }
                  
                  if (!insurance.expDate?.trim()) {
                      errors.expDate = 'Expiry date is required when insurance information is provided';
                      hasInsuranceErrors = true;
                  }
              }
              
              insuranceValidationErrors[index] = errors;
          });
      }
  
      setErrors(newErrors);
      setInsuranceErrors(insuranceValidationErrors);
      return Object.keys(newErrors).length === 0 && !hasInsuranceErrors;
  };

    const handleInputChange = (field, value) => {
        const updatedData = { ...formData, [field]: value };
        setFormData(updatedData);
        onChange(updatedData);
        if (errors[field]) {
            setErrors({ ...errors, [field]: '' });
        }
        if (field === 'country') {
            if (value) {
                const selectedCountry = countriesOptions.find(option => option.value === value);
                if (selectedCountry) {
                    setSelectedCountryIsoCode(selectedCountry.isoCode);
                    setIsZipEnabled(true);
                }
            } else {
                setSelectedCountryIsoCode('');
                setIsZipEnabled(false);
            }
            setFetchedState('');
            setFetchedCity('');
            setFormData(prev => ({
                ...prev,
                pincode: '',
                state: '',
                districtCity: ''
            }));
        }
        if (field === 'pincode') {
            setFetchedState('');
            setFetchedCity('');
            setFormData(prev => ({
                ...prev,
                state: '',
                districtCity: ''
            }));
        }
    };

    const handleComplaintChange = (complaint, checked) => {
      const updatedComplaints = checked
          ? [...formData.complaints, complaint]
          : formData.complaints.filter(c => c !== complaint);
      
      const updatedData = { ...formData, complaints: updatedComplaints };
      setFormData(updatedData);
      onChange(updatedData);
    };

    const handleOtherComplaintChange = (value) => {
      const otherComplaintsArray = value
        .split(',')
        .map(item => item.trim())
        .filter(item => item.length > 0);
      const updatedData = { 
        ...formData, 
        otherComplaints: otherComplaintsArray,
        otherComplaintInput: value
      };
      setFormData(updatedData);
      onChange(updatedData);
    };

    const addInsuranceEntry = () => {
      const newInsurance = {
        name: '',
        policyNumber: '',
        carrierName1: '',
        carrierName2: '',
        groupId1: '',
        groupId2: '',
        expDate: ''
      };
      
      const updatedData = {
        ...formData,
        insuranceData: [...formData.insuranceData, newInsurance]
      };
      
      setFormData(updatedData);
      onChange(updatedData);
    };
    
    const removeInsuranceEntry = (index) => {
      if (formData.insuranceData.length > 1) {
        const updatedInsurance = formData.insuranceData.filter((_, i) => i !== index);
        const updatedData = {
          ...formData,
          insuranceData: updatedInsurance
        };
        
        setFormData(updatedData);
        onChange(updatedData);
      }
    };
    
    const updateInsuranceField = (index, field, value) => {
      const updatedInsurance = [...formData.insuranceData];
      updatedInsurance[index] = {
        ...updatedInsurance[index],
        [field]: value
      };
      
      const updatedData = {
        ...formData,
        insuranceData: updatedInsurance
      };
      
      setFormData(updatedData);
      onChange(updatedData);

      if (insuranceErrors[index]?.[field]) {
        const updatedErrors = [...insuranceErrors];
        if (updatedErrors[index]) {
            delete updatedErrors[index][field];
            setInsuranceErrors(updatedErrors);
        }
      }
    };

    const handleNext = () => {
        if (validateForm()) {
            onNext();
        }
    };

    const complaints = [
      'Coronary artery disease',
      'High blood pressure',
      'Cardiac arrest',
      'Congestive heart failure',
      'Arrhythmia',
      'Peripharal artery disease',
      'Stroke',
      'Congenital Heart disease'
    ];

    const languages = [
        'English',
        'Spanish',
        'French',
        'German',
        'Italian',
        'Portuguese',
        'Chinese',
        'Japanese',
        'Hindi',
        'Arabic'
    ];

    const reportType = [
        'Urgent',
        'Emergent',
    ]

    const salutations = [
      'Mr',
      'Mrs',
      'Miss',
      'Ms'
    ]

    return (
      <div>
        <CForm>
          {/* Patient Information */}
          <CCard className="mb-4 mt-4">
            <CCardHeader>
              <h6>New Patient</h6>
            </CCardHeader>
            <CCardBody>
              <CRow className="mb-3">
                <CCol md={3}>
                  <CFormLabel>
                    Title <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    invalid={!!errors.title}
                  >
                    <option value="">Select a Salutation</option>
                    {salutations.map((sal) => (
                      <option key={sal} value={sal}>
                        {sal}
                      </option>
                    ))}
                  </CFormSelect>
                  {errors.title && (
                    <div className="invalid-feedback d-block">{errors.title}</div>
                  )}
                </CCol>
                <CCol md={3}>
                  <CFormLabel>
                    First Name <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="First Name"
                    invalid={!!errors.firstName}
                  />
                  {errors.firstName && (
                    <div className="invalid-feedback d-block">{errors.firstName}</div>
                  )}
                </CCol>
                <CCol md={3}>
                  <CFormLabel>Middle Name</CFormLabel>
                  <CFormInput
                    value={formData.middleName}
                    onChange={(e) => handleInputChange('middleName', e.target.value)}
                    placeholder="Middle Name"
                    invalid={!!errors.middleName}
                  />
                  {errors.middleName && (
                    <div className="invalid-feedback d-block">{errors.middleName}</div>
                  )}
                </CCol>
                <CCol md={3}>
                  <CFormLabel>
                    Last Name <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Last Name"
                    invalid={!!errors.lastName}
                  />
                  {errors.lastName && (
                    <div className="invalid-feedback d-block">{errors.lastName}</div>
                  )}
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CFormLabel>
                    Gender <span className="text-danger">*</span>
                  </CFormLabel>
                  <div className="d-flex gap-3 mt-2">
                    <CFormCheck
                      type="radio"
                      name="gender"
                      id="male"
                      label="Male"
                      checked={formData.gender === 'Male'}
                      onChange={() => handleInputChange('gender', 'Male')}
                    />
                    <CFormCheck
                      type="radio"
                      name="gender"
                      id="female"
                      label="Female"
                      checked={formData.gender === 'Female'}
                      onChange={() => handleInputChange('gender', 'Female')}
                    />
                  </div>
                  {errors.gender && <div className="invalid-feedback d-block">{errors.gender}</div>}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Date of Birth <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    invalid={!!errors.dateOfBirth}
                  />
                  {errors.dateOfBirth && (
                    <div className="invalid-feedback d-block">{errors.dateOfBirth}</div>
                  )}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Email ID <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="email"
                    value={formData.emailId}
                    onChange={(e) => handleInputChange('emailId', e.target.value)}
                    placeholder="Email ID"
                    invalid={!!errors.emailId}
                  />
                  {errors.emailId && (
                    <div className="invalid-feedback d-block">{errors.emailId}</div>
                  )}
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CFormLabel>
                    Mobile 1 <span className="text-danger">*</span>
                  </CFormLabel>
                  <div style={{ width: '100%' }}>
                    <PhoneInput
                      containerStyle={{ width: '100%' }}
                      inputStyle={{
                        width: '100%',
                        height: '38px',
                        paddingLeft: '48px',
                        borderRadius: '0.375rem',
                        border: '1px solid #ced4da'
                      }}
                      buttonStyle={{ borderTopLeftRadius: '0.375rem', borderBottomLeftRadius: '0.375rem' }}
                      country={'in'} 
                      value={formData.mobile1}
                      onChange={(value) => handleInputChange('mobile1', value)}
                      enableSearch={true}
                      countryCodeEditable={false}
                      inputProps={{
                        name: 'mobile1',
                        required: true,
                        className: `${errors.mobile1 ? 'is-invalid' : ''}`,
                      }}
                    />
                  </div>
                  {errors.mobile1 && (
                    <div className="invalid-feedback d-block">{errors.mobile1}</div>
                  )}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>Mobile 2</CFormLabel>
                  <div style={{ width: '100%' }}>
                    <PhoneInput
                      containerStyle={{ width: '100%' }}
                      inputStyle={{
                        width: '100%',
                        height: '38px',
                        paddingLeft: '48px',
                        borderRadius: '0.375rem',
                        border: '1px solid #ced4da'
                      }}
                      buttonStyle={{ borderTopLeftRadius: '0.375rem', borderBottomLeftRadius: '0.375rem' }}
                      country={'in'} 
                      value={formData.mobile2}
                      onChange={(value) => handleInputChange('mobile2', value)}
                      enableSearch={true}
                      countryCodeEditable={false}
                      inputProps={{
                        name: 'mobile2',
                        required: true,
                        className: `${errors.mobile2 ? 'is-invalid' : ''}`,
                      }}
                    />
                  </div>
                  {errors.mobile2 && (
                    <div className="invalid-feedback d-block">{errors.mobile2}</div>
                  )}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Pref. Language <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    value={formData.prefLanguage}
                    onChange={(e) => handleInputChange('prefLanguage', e.target.value)}
                    invalid={!!errors.prefLanguage}
                  >
                    <option value="">Select a Language</option>
                    {languages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </CFormSelect>
                  {errors.prefLanguage && (
                    <div className="invalid-feedback d-block">{errors.prefLanguage}</div>
                  )}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          {/* Address */}
          <CCard className="mb-4">
            <CCardHeader>
              <h6>Address</h6>
            </CCardHeader>
            <CCardBody>
              <CRow className="mb-3">
                <CCol md={4}>
                  <CFormLabel>
                    Street 1 <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.street1}
                    onChange={(e) => handleInputChange('street1', e.target.value)}
                    placeholder="Address"
                    invalid={!!errors.street1}
                  />
                  {errors.street1 && (
                    <div className="invalid-feedback d-block">{errors.street1}</div>
                  )}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Street 2 <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.street2}
                    onChange={(e) => handleInputChange('street2', e.target.value)}
                    placeholder="Street 2"
                    invalid={!!errors.street2}
                  />
                  {errors.street2 && (
                    <div className="invalid-feedback d-block">{errors.street2}</div>
                  )}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Country <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    value={formData.country || ''}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    invalid={!!errors.country}
                  >
                    <option value="">Select a Country</option>
                    {countriesOptions.map((country) => (
                      <option key={country.value} value={country.value}>
                        {country.label}
                      </option>
                    ))}
                  </CFormSelect>
                  {errors.country && (
                    <div className="invalid-feedback d-block">{errors.country}</div>
                  )}
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CFormLabel>
                    Pincode <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.pincode || ''}
                    onChange={(e) => handleInputChange('pincode', e.target.value)}
                    onBlur={handlePincodeBlur}
                    maxLength={6}
                    placeholder="Enter Pincode"
                    invalid={!!errors.pincode}
                    disabled={!isZipEnabled}
                  />
                  {errors.pincode && (
                    <div className="invalid-feedback d-block">{errors.pincode}</div>
                  )}
                </CCol>

                <CCol md={4}>
                  <CFormLabel>
                    District/City <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={fetchedCity || formData.districtCity || ''}
                    onChange={(e) => handleInputChange('districtCity', e.target.value)}
                    placeholder="District/City"
                    invalid={!!errors.districtCity}
                    // disabled={!isZipEnabled || !!fetchedCity}
                    disabled
                  />
                  {errors.districtCity && (
                    <div className="invalid-feedback d-block">{errors.districtCity}</div>
                  )}
                </CCol>

                <CCol md={4}>
                  <CFormLabel>
                    State <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={fetchedState || formData.state || ''}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    placeholder="State"
                    invalid={!!errors.state}
                    // disabled={!isZipEnabled || !!fetchedState}
                    disabled
                  />
                  {errors.state && <div className="invalid-feedback d-block">{errors.state}</div>}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          {/* Insurance */}
          <CCard className="mb-4">
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <h6>Insurance Information</h6>
              <CButton
                color="primary"
                variant="outline"
                size="sm"
                onClick={addInsuranceEntry}
              >
                + Add Insurance
              </CButton>
            </CCardHeader>
            <CCardBody>

              {/* Dynamic Insurance Entries */}
              {formData.insuranceData.map((insurance, index) => (
                <div key={index} className="border rounded p-3 mb-3" style={{ backgroundColor: '#f8f9fa' }}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0">Insurance {index + 1}</h6>
                    {formData.insuranceData.length > 1 && (
                      <CButton
                        color="danger"
                        variant="outline"
                        size="sm"
                        onClick={() => removeInsuranceEntry(index)}
                      >
                        Remove
                      </CButton>
                    )}
                  </div>

                  <CRow className="mb-3">
                    <CCol md={4}>
                      <CFormLabel>Insurance Name</CFormLabel>
                      <CFormInput
                        value={insurance.name}
                        onChange={(e) => updateInsuranceField(index, 'name', e.target.value)}
                        placeholder="Insurance Name"
                        invalid={!!(insuranceErrors[index]?.name)}
                      />
                      {insuranceErrors[index]?.name && (
                        <div className="invalid-feedback d-block">{insuranceErrors[index].name}</div>
                      )}
                    </CCol>
                    <CCol md={4}>
                      <CFormLabel>Policy Number</CFormLabel>
                      <CFormInput
                        value={insurance.policyNumber}
                        onChange={(e) => updateInsuranceField(index, 'policyNumber', e.target.value)}
                        placeholder="Policy Number"
                        invalid={!!(insuranceErrors[index]?.policyNumber)}
                      />
                      {insuranceErrors[index]?.policyNumber && (
                        <div className="invalid-feedback d-block">{insuranceErrors[index].policyNumber}</div>
                      )}
                    </CCol>
                    <CCol md={4}>
                      <CFormLabel>Expiration Date</CFormLabel>
                      <CFormInput
                        type="date"
                        value={insurance.expDate}
                        onChange={(e) => updateInsuranceField(index, 'expDate', e.target.value)}
                        invalid={!!(insuranceErrors[index]?.expDate)}
                      />
                      {insuranceErrors[index]?.expDate && (
                        <div className="invalid-feedback d-block">{insuranceErrors[index].expDate}</div>
                      )}
                    </CCol>
                  </CRow>

                  <CRow className="mb-3">
                    <CCol md={6}>
                      <CFormLabel>Primary Carrier Name</CFormLabel>
                      <CFormInput
                        value={insurance.carrierName1}
                        onChange={(e) => updateInsuranceField(index, 'carrierName1', e.target.value)}
                        placeholder="Primary Carrier Name"
                      />
                    </CCol>
                    <CCol md={6}>
                      <CFormLabel>Secondary Carrier Name</CFormLabel>
                      <CFormInput
                        value={insurance.carrierName2}
                        onChange={(e) => updateInsuranceField(index, 'carrierName2', e.target.value)}
                        placeholder="Secondary Carrier Name"
                      />
                    </CCol>
                  </CRow>

                  <CRow className="mb-3">
                    <CCol md={6}>
                      <CFormLabel>Primary Group ID</CFormLabel>
                      <CFormInput
                        value={insurance.groupId1}
                        onChange={(e) => updateInsuranceField(index, 'groupId1', e.target.value)}
                        placeholder="Primary Group ID"
                      />
                    </CCol>
                    <CCol md={6}>
                      <CFormLabel>Secondary Group ID</CFormLabel>
                      <CFormInput
                        value={insurance.groupId2}
                        onChange={(e) => updateInsuranceField(index, 'groupId2', e.target.value)}
                        placeholder="Secondary Group ID"
                      />
                    </CCol>
                  </CRow>
                </div>
              ))}

              {/* Complaints Section */}
              <div className="mt-4">
                <CFormLabel>Complaints</CFormLabel>
                <CRow>
                  {complaints.map((complaint, index) => (
                    <CCol md={4} key={complaint} className="mb-2">
                      <CFormCheck
                        id={`complaint-${index}`}
                        label={complaint}
                        checked={formData.complaints.includes(complaint)}
                        onChange={(e) => handleComplaintChange(complaint, e.target.checked)}
                      />
                    </CCol>
                  ))}
                </CRow>
                
                <CRow className="mt-3">
                  <CCol md={8}>
                    <CFormLabel>Other Complaints (separate multiple with commas)</CFormLabel>
                    <CFormInput
                      value={formData.otherComplaintInput || ''}
                      onChange={(e) => handleOtherComplaintChange(e.target.value)}
                      placeholder="e.g., Chest pain, Dizziness, Fatigue"
                    />
                    {formData.otherComplaints && formData.otherComplaints.length > 0 && (
                      <small className="text-muted mt-1 d-block">
                        Parsed: {formData.otherComplaints.join(', ')}
                      </small>
                    )}
                  </CCol>
                </CRow>
              </div>
            </CCardBody>
          </CCard>

          {/* Diagnosis Information */}
          <CCard className="mb-4">
            <CCardHeader>
              <h6>Diagnosis Information</h6>
            </CCardHeader>
            <CCardBody>
              <CRow className="mb-3">
                <CCol md={4}>
                  <CFormLabel>Medication</CFormLabel>
                  <CFormInput
                    value={formData.medication}
                    onChange={(e) => handleInputChange('medication', e.target.value)}
                    placeholder="Medication"
                  />
                </CCol>
                <CCol md={4}>
                  <CFormLabel>Indication</CFormLabel>
                  <CFormInput
                    value={formData.indication}
                    onChange={(e) => handleInputChange('indication', e.target.value)}
                    placeholder="Indication"
                  />
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Reason for Test (CPT Code) <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.reasonforTest}
                    onChange={(e) => handleInputChange('reasonforTest', e.target.value)}
                    placeholder="Reason for Test (CPT Code)"
                    invalid={!!errors.reasonforTest}
                  />
                  {errors.reasonforTest && (
                    <div className="invalid-feedback d-block">{errors.reasonforTest}</div>
                  )}
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CFormLabel>
                    Symptoms <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.symptoms}
                    onChange={(e) => handleInputChange('symptoms', e.target.value)}
                    placeholder="Type and select"
                    invalid={!!errors.symptoms}
                  />
                  {errors.symptoms && (
                    <div className="invalid-feedback d-block">{errors.symptoms}</div>
                  )}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Alert <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={formData.alert}
                    onChange={(e) => handleInputChange('alert', e.target.value)}
                    placeholder="Type and select"
                    invalid={!!errors.alert}
                  />
                  {errors.alert && <div className="invalid-feedback d-block">{errors.alert}</div>}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Report Type <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    value={formData.reportType}
                    onChange={(e) => handleInputChange('reportType', e.target.value)}
                    invalid={!!errors.reportType}
                  >
                    <option value="">Select</option>
                    {reportType.map((report) => (
                      <option key={report} value={report}>
                        {report}
                      </option>
                    ))}
                  </CFormSelect>
                  {errors.reportType && (
                    <div className="invalid-feedback d-block">{errors.reportType}</div>
                  )}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          {/* Practice */}
          <CCard className="mb-4">
            <CCardHeader>
              <h6>Practice</h6>
            </CCardHeader>
            <CCardBody>
              <CRow className="mb-3">
                <CCol md={4}>
                  <CFormLabel>
                    Practice <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={practiceInfo?.practice + ' ' + practiceInfo?.practiceLocation}
                    readOnly
                    placeholder="Fixed oractice"
                    invalid={!!errors.practice}
                  />
                  {/* {errors.practice && (
                    <div className="invalid-feedback d-block">{errors.practice}</div>
                  )} */}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Physician <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    value={practiceInfo?.name}
                    readOnly
                    placeholder="Fixed name"
                    invalid={!!errors.physician}
                  />
                  {/* {errors.physician && (
                    <div className="invalid-feedback d-block">{errors.physician}</div>
                  )} */}
                </CCol>
                <CCol md={4}>
                  <CFormLabel>
                    Physician Assistant <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    value={formData.physicianAssistant}
                    onChange={(e) => handleInputChange('physicianAssistant', e.target.value)}
                    invalid={!!errors.physicianAssistant}
                  >
                    <option value="">Select Physician Assistant</option>
                    {phyAssistants.map((assistant) => (
                      <option key={assistant.id} value={assistant.id}>
                        {assistant.firstname + ' ' + assistant.lastname}
                      </option>
                    ))}
                  </CFormSelect>
                  {errors.physicianAssistant && (
                    <div className="invalid-feedback d-block">{errors.physicianAssistant}</div>
                  )}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          {/* Action Buttons */}
          <div className="d-flex justify-content-end gap-2">
            <CButton variant="outline" color="secondary" onClick={onCancel}>
              Cancel
            </CButton>
            <CButton color="primary" onClick={handleNext}>
              Next
            </CButton>
          </div>
        </CForm>
      </div>
    )
};

export default PatientForm;