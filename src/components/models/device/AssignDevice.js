import React, { useState, useEffect } from 'react'
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton, CForm, CFormInput, CFormSelect, CRow, CCol, CFormLabel } from '@coreui/react-pro'
import { getPractice, getPracticeLocation, addUsers ,getMonitoringCenter,getMonitoringCenterLocation,editUsers,getUsers} from 'src/service/admin.js'
import { getDevices,assignDevice } from '../../../service/device'
import useToast from 'src/utils/toast.js';
import 'react-phone-input-2/lib/style.css';

const AssignDeviceModal = ({ isVisible, onClose ,deviceId,onDeviceUpdated}) => {
  const [practiceOptions, setPracticeOptions] = useState([])
  const [practiceLocationOptions, setPracticeLocationOptions] = useState([])
  const [monitoringCenterOptions, setMonitoringCenterOptions] = useState([])
  const [monitoringCenterLocationOptions, setMonitoringCenterLocationOptions] = useState([])
  const { showToast, renderToasts } = useToast();
  const initialFormData={
        deviceType:  '',
        serialNumber: '',
        macId:  '',
        status:  '',
        contactEmail:'',
        practice: '',
        practiceLocation: '',
        monitoringCenter:  '',
        monitoringCenterLocation:  '',
        practiceId:null,
        practiceLocationId:null,
        monitoringCenterId:null,
        monitoringCenterLocationId:null
  }
  const [formData, setFormData] = useState(initialFormData)

  const fetchDeviceData = async () => {
    const response = await getDevices({deviceId})
    setFormData({
        ...formData,
        id:response.resData[0].id||null,
        deviceType: response.resData[0].deviceType || '',
        serialNumber: response.resData[0].serialNumber || '',
        macId: response.resData[0].macId || '',
        status: response.resData[0].status || '',
        contactEmail: response.resData[0].contactEmail || '',
        practice: response.resData[0].practice || '',
        practiceLocation: response.resData[0].practiceLocation || '',
        monitoringCenter: response.resData[0].monitoringCenter || '',
        monitoringCenterLocation: response.resData[0].monitoringCenterLocation || '',
        practiceId:null,
        practiceLocationId:null,
        monitoringCenterId:null,
        monitoringCenterLocationId:null
      })
  }
  const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions(response.map(practice => ({ label: practice.name, value: practice.id })))
  }
  const fetchMonitoringCenter = async () => {
    const response = await getMonitoringCenter()
    setMonitoringCenterOptions(response.map(practice => ({ label: practice.name, value: practice.id })))
  }

  const handlePracticeChange = async (e) => {
    const practiceId = e.target.value
    if (practiceId) {
      const response = await getPracticeLocation(practiceId)
      setPracticeLocationOptions(
        response.map(location => ({ label: location.name, value: location.id }))
      )
    }
  }

  const handleMonitoringCenterChange = async (e) => {
    const monitoringCenterId = e.target.value
    setFormData({ ...formData, monitoringCenterId })

    if (monitoringCenterId) {
      const response = await getMonitoringCenterLocation(monitoringCenterId)
      setMonitoringCenterLocationOptions(
        response.map(location => ({ label: location.name, value: location.id }))
      )
    }
  }
  const handleMonitoringCenterLocationChange = (e) => {
    setFormData({ ...formData, monitoringCenterLocationId: e.target.value });
  };
  const handlePracticeLocationChange = (e) => {
    setFormData({ ...formData, practiceLocationId: e.target.value });
  };

  useEffect(() => {
    if (deviceId) {
    fetchDeviceData() 
    fetchPractices()
    fetchMonitoringCenter()
    }
  }, [deviceId])


  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }


useEffect(() => {
    const findPreSelectedOption = (label, options) =>
      options.find((option) => option.label === label);

    if (formData.practice && practiceOptions.length > 0) {
      const preSelectedPractice = findPreSelectedOption(
        formData.practice,
        practiceOptions
      );
      if (preSelectedPractice && formData.practiceId !== preSelectedPractice.value) {
        setFormData((prev) => ({
          ...prev,
          practiceId: preSelectedPractice.value,
        }));
        handlePracticeChange({ target: { value: preSelectedPractice.value } });
      }
    }
  
    // Update practiceLocationId if needed
    if (formData.practiceLocation && practiceLocationOptions.length > 0) {
      const preSelectedPracticeLocation = findPreSelectedOption(
        formData.practiceLocation,
        practiceLocationOptions
      );
      if (
        preSelectedPracticeLocation &&
        formData.practiceLocationId !== preSelectedPracticeLocation.value
      ) {
        setFormData((prev) => ({
          ...prev,
          practiceLocationId: preSelectedPracticeLocation.value,
        }));
        handlePracticeLocationChange({
          target: { value: preSelectedPracticeLocation.value },
        });
      }
    }
  
    // Update monitoringCenterId if needed
    if (formData.monitoringCenter && monitoringCenterOptions.length > 0) {
      const preSelectedMonitoringCenter = findPreSelectedOption(
        formData.monitoringCenter,
        monitoringCenterOptions
      );
      if (
        preSelectedMonitoringCenter &&
        formData.monitoringCenterId !== preSelectedMonitoringCenter.value
      ) {
        setFormData((prev) => ({
          ...prev,
          monitoringCenterId: preSelectedMonitoringCenter.value,
        }));
        handleMonitoringCenterChange({
          target: { value: preSelectedMonitoringCenter.value },
        });
      }
    }
  
    // Update monitoringCenterLocationId if needed
    if (
      formData.monitoringCenterLocation &&
      monitoringCenterLocationOptions.length > 0
    ) {
      const preSelectedMonitoringCenterLocation = findPreSelectedOption(
        formData.monitoringCenterLocation,
        monitoringCenterLocationOptions
      );
      if (
        preSelectedMonitoringCenterLocation &&
        formData.monitoringCenterLocationId !==
          preSelectedMonitoringCenterLocation.value
      ) {
        setFormData((prev) => ({
          ...prev,
          monitoringCenterLocationId:
            preSelectedMonitoringCenterLocation.value,
        }));
        handleMonitoringCenterLocationChange({
          target: { value: preSelectedMonitoringCenterLocation.value },
        });
      }
    }
  }, [
    formData.practice,
    formData.practiceLocation,
    formData.monitoringCenter,
    formData.monitoringCenterLocation,
    practiceOptions,
    practiceLocationOptions,
    monitoringCenterOptions,
    monitoringCenterLocationOptions,
  ])
  
  const cleanFormData = (data) => {
    return Object.fromEntries(Object.entries(data).filter(([_, value]) => value !== '' && value !== null));
  }

  const resetForm = () => {
    setFormData(initialFormData);  // Reset form data to initial values
    setPracticeOptions([]);
    setPracticeLocationOptions([]); // Clear practice location options
    setMonitoringCenterOptions([])
    setMonitoringCenterLocationOptions([]); // Clear monitoring center location options
  }
  const handleModalClose = () => {
    resetForm();
    onClose(); // Ensure the parent component is also notified about the modal close
  };

  const handleSubmit = async () => {
    try {
      const cleanedData = cleanFormData(formData);
      await assignDevice(cleanedData)
      showToast('Device Assisgned successfully');
      onDeviceUpdated()  // Notify the parent component
      onClose()
     resetForm()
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
      <CModal visible={isVisible} onClose={handleModalClose} alignment="center" size="md">
        <CModalHeader className="border-0">
          <h5 className="modal-title">Assign Device</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>
                      Device<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.deviceType} name="deviceType" onChange={handleInputChange} readOnly />
                  </CCol>
                  <CCol>
                    <CFormLabel>
                      Device Serial No<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.serialNumber} name="serialNumber" onChange={handleInputChange} readOnly/>
                  </CCol>
                </CRow>

                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>
                      MAC Address<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.macId} name="macId" onChange={handleInputChange} readOnly />
                  </CCol>
                  <CCol>
                    <CFormLabel>
                      Device Status<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput required value={formData.status} name="status" onChange={handleInputChange} readOnly/>
                  </CCol>
                </CRow>

            <CRow className="mb-3">
              <CCol>
              <CFormLabel>
                      Practice<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormSelect value={formData.practiceId}required onChange={handlePracticeChange}>
                      <option>Select Practice</option>
                      {practiceOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </CFormSelect>
              </CCol>
              <CCol>
              <CFormLabel>
                      Practice Location<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormSelect required  value={formData.practiceLocationId} onChange={handlePracticeLocationChange}>
                      <option>Select Practice Location</option>
                      {practiceLocationOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </CFormSelect>
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol>
              <CFormLabel>
                      Monitoring Center<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormSelect required  value={formData.monitoringCenterId} onChange={handleMonitoringCenterChange}>
                      <option>Select Monitoring Center</option>
                      {monitoringCenterOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </CFormSelect>
              </CCol>
              <CCol>
              <CFormLabel>
              Monitoring Center Location<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormSelect required  value={formData.monitoringCenterLocationId} onChange={handleMonitoringCenterLocationChange}>
                      <option>Select Monitoring Center Location</option>
                      {monitoringCenterLocationOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </CFormSelect>
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton color="white" style={{ width: '150px', border: '1px solid black' }} onClick={handleModalClose}>
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '150px' }} onClick={handleSubmit}>
            Confirm
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default AssignDeviceModal
