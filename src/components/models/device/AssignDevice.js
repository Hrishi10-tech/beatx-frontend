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
import _ from 'lodash'
import React, { useState, useEffect } from 'react'
import Select from 'react-select'

import EditModel from 'src/components/models/Edit.js'
import {
  getPractice,
  getPracticeLocation,
  getMonitoringCenter,
  getMonitoringCenterLocation,
} from 'src/service/admin.js'
import useToast from 'src/utils/toast.js'

import { getDevices, assignDevice } from '../../../service/device'

const AssignDeviceModal = ({
  isVisible,
  onClose,
  deviceId,
  onDeviceUpdated,
  global,
  deviceSerialNumbers,
}) => {
  const [practiceOptions, setPracticeOptions] = useState([])
  const [practiceLocationOptions, setPracticeLocationOptions] = useState([])
  const [monitoringCenterOptions, setMonitoringCenterOptions] = useState([])
  const [monitoringCenterLocationOptions, setMonitoringCenterLocationOptions] = useState([])
  const { showToast, renderToasts } = useToast()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const initialFormData = {
    deviceType: '',
    serialNumber: '',
    macId: '',
    status: '',
    contactEmail: '',
    practice: '',
    practiceLocation: '',
    monitoringCenter: '',
    monitoringCenterLocation: '',
    practiceId: null,
    practiceLocationId: null,
    monitoringCenterId: null,
    monitoringCenterLocationId: null,
    deviceIds: [],
  }
  const [originalData, setOriginalData] = useState(initialFormData)
  const [formData, setFormData] = useState(initialFormData)
  const [preselectedValue, setPreselectedValue] = useState(null)
  const [preselectedPracticeLocationValue, setPreselectedPracticeLocationValue] = useState(null)
  const [preselectedMonitoringValue, setPreselectedMonitoringValue] = useState(null)
  const [preselectedMonitoringLocationValue, setPreselectedMonitoringLocationValue] = useState(null)

  const fetchDeviceData = async () => {
    const response = await getDevices({ deviceId })
    const fetchedData = {
      ...formData,
      id: response.resData[0].id || null,
      deviceType: response.resData[0].deviceType || '',
      serialNumber: response.resData[0].serialNumber || '',
      macId: response.resData[0].macId || '',
      status: response.resData[0].status || '',
      contactEmail: response.resData[0].contactEmail || '',
      practice: response.resData[0].practice || '',
      practiceLocation: response.resData[0].practiceLocation || '',
      monitoringCenter: response.resData[0].monitoringCenter || '',
      monitoringCenterLocation: response.resData[0].monitoringCenterLocation || '',
      practiceId: null,
      practiceLocationId: null,
      monitoringCenterId: null,
      monitoringCenterLocationId: null,
      deviceIds: Array.isArray(deviceId) ? deviceId : [deviceId],
    }
    setFormData(fetchedData)
    setOriginalData(fetchedData)
  }
  const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions(
      response.map((practice) => ({
        label: _.startCase(practice.name),
        value: practice.id,
        originalLabel: practice.name,
      })),
    )
  }
  const fetchMonitoringCenter = async () => {
    const response = await getMonitoringCenter()
    setMonitoringCenterOptions(
      response.map((practice) => ({
        label: _.startCase(practice.name),
        value: practice.id,
        originalLabel: practice.name,
      })),
    )
  }

  const handlePracticeChange = async (selectedOption) => {
    if (selectedOption) {
      const newPracticeId = selectedOption.value

      setPreselectedValue(selectedOption)

      setFormData((prev) => {
        // Check if the new practice ID is different from the previous one
        const isPracticeChanged = prev.practiceId !== newPracticeId

        return {
          ...prev,
          practiceId: newPracticeId,
          practice: selectedOption.originalLabel,
          // Reset practiceLocation and practiceLocationId only if the practice changes
          practiceLocation: isPracticeChanged ? '' : prev.practiceLocation,
          practiceLocationId: isPracticeChanged ? null : prev.practiceLocationId,
        }
      })

      if (!newPracticeId) return

      setPreselectedPracticeLocationValue(null)

      // Fetch new practice locations
      const response = await getPracticeLocation(newPracticeId)
      setPracticeLocationOptions(
        response.map((location) => ({
          label: _.startCase(location.name),
          value: location.id,
          originalLabel: location.name,
        })),
      )
    }
  }

  const handlePracticeLocationChange = (selectedOption) => {
    setPreselectedPracticeLocationValue(selectedOption)
    setFormData((prev) => ({
      ...prev,
      practiceLocationId: selectedOption.value,
      practiceLocation: selectedOption.originalLabel,
    }))
  }

  const handleMonitoringCenterChange = async (selectedOption) => {
    if (selectedOption) {
      const newMonitoringCenterId = selectedOption.value

      setPreselectedMonitoringValue(selectedOption)

      setFormData((prev) => {
        // Check if the monitoring center ID has changed
        const isMonitoringCenterChanged = prev.monitoringCenterId !== newMonitoringCenterId

        return {
          ...prev,
          monitoringCenterId: newMonitoringCenterId,
          monitoringCenter: selectedOption.originalLabel,
          // Reset monitoringCenterLocation and monitoringCenterLocationId if the monitoring center changes
          monitoringCenterLocation: isMonitoringCenterChanged ? '' : prev.monitoringCenterLocation,
          monitoringCenterLocationId: isMonitoringCenterChanged
            ? null
            : prev.monitoringCenterLocationId,
        }
      })

      setPreselectedMonitoringLocationValue(null)

      if (newMonitoringCenterId) {
        // Fetch new monitoring center locations
        const response = await getMonitoringCenterLocation(newMonitoringCenterId)
        setMonitoringCenterLocationOptions(
          response.map((location) => ({
            label: _.startCase(location.name),
            value: location.id,
            originalLabel: location.name,
          })),
        )
      }
    }
  }

  const handleMonitoringCenterLocationChange = (selectedOption) => {
    setPreselectedMonitoringLocationValue(selectedOption)
    setFormData((prev) => ({
      ...prev,
      monitoringCenterLocationId: selectedOption.value,
      monitoringCenterLocation: selectedOption.originalLabel,
    }))
  }

  useEffect(() => {
    if (isVisible && deviceId) {
      fetchDeviceData()
      fetchPractices()
      fetchMonitoringCenter()
    } else if (!isVisible) {
      // Reset form when modal is closed
      resetForm()
    }
  }, [deviceId, isVisible])

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  useEffect(() => {
    const findPreSelectedOption = (label, options) =>
      options.find((option) => option.label === _.startCase(label))

    if (formData.practice && practiceOptions.length > 0) {
      const preSelectedPractice = findPreSelectedOption(formData.practice, practiceOptions)
      if (preSelectedPractice && formData.practiceId !== preSelectedPractice.value) {
        setPreselectedValue(preSelectedPractice)
        setFormData((prev) => ({
          ...prev,
          practiceId: preSelectedPractice.value,
          practice: preSelectedPractice.originalLabel,
        }))
        setOriginalData((prev) => ({
          ...prev,
          practiceId: preSelectedPractice.value,
          practice: preSelectedPractice.originalLabel,
        }))
        handlePracticeChange(preSelectedPractice)
      }
    }
    // Update practiceLocationId if needed
    if (formData.practiceLocation && practiceLocationOptions.length > 0) {
      const preSelectedPracticeLocation = findPreSelectedOption(
        formData.practiceLocation,
        practiceLocationOptions,
      )
      if (
        preSelectedPracticeLocation &&
        formData.practiceLocationId !== preSelectedPracticeLocation.value
      ) {
        setPreselectedPracticeLocationValue(preSelectedPracticeLocation)
        setFormData((prev) => ({
          ...prev,
          practiceLocationId: preSelectedPracticeLocation.value,
          practiceLocation: preSelectedPracticeLocation.originalLabel,
        }))
        setOriginalData((prev) => ({
          ...prev,
          practiceLocationId: preSelectedPracticeLocation.value,
          practiceLocation: preSelectedPracticeLocation.originalLabel,
        }))
      }
    }

    // Update monitoringCenterId if needed
    if (formData.monitoringCenter && monitoringCenterOptions.length > 0) {
      const preSelectedMonitoringCenter = findPreSelectedOption(
        formData.monitoringCenter,
        monitoringCenterOptions,
      )
      if (
        preSelectedMonitoringCenter &&
        formData.monitoringCenterId !== preSelectedMonitoringCenter.value
      ) {
        setPreselectedMonitoringValue(preSelectedMonitoringCenter)
        setFormData((prev) => ({
          ...prev,
          monitoringCenterId: preSelectedMonitoringCenter.value,
        }))
        setOriginalData((prev) => ({
          ...prev,
          monitoringCenterId: preSelectedMonitoringCenter.value,
        }))
        handleMonitoringCenterChange(preSelectedMonitoringCenter)
      }
    }

    // Update monitoringCenterLocationId if needed
    if (formData.monitoringCenterLocation && monitoringCenterLocationOptions.length > 0) {
      const preSelectedMonitoringCenterLocation = findPreSelectedOption(
        formData.monitoringCenterLocation,
        monitoringCenterLocationOptions,
      )
      if (
        preSelectedMonitoringCenterLocation &&
        formData.monitoringCenterLocationId !== preSelectedMonitoringCenterLocation.value
      ) {
        setPreselectedMonitoringLocationValue(preSelectedMonitoringCenterLocation)
        setFormData((prev) => ({
          ...prev,
          monitoringCenterLocationId: preSelectedMonitoringCenterLocation.value,
        }))
        setOriginalData((prev) => ({
          ...prev,
          monitoringCenterLocationId: preSelectedMonitoringCenterLocation.value,
        }))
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
    return Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== '' && value !== null),
    )
  }

  const resetForm = () => {
    setFormData(initialFormData) // Reset form data to initial values
    setPracticeOptions([])
    setPracticeLocationOptions([]) // Clear practice location options
    setMonitoringCenterOptions([])
    setMonitoringCenterLocationOptions([]) // Clear monitoring center location options
    setPreselectedValue(null)
    setPreselectedPracticeLocationValue(null)
    setPreselectedMonitoringValue(null)
    setPreselectedMonitoringLocationValue(null)
  }
  const handleModalClose = () => {
    resetForm()
    onClose() // Ensure the parent component is also notified about the modal close
  }
  const validateFields = () => {
    const requiredFields = [
      { field: 'practiceId', displayName: 'Practice' },
      { field: 'practiceLocationId', displayName: 'Practice Location' },
      { field: 'monitoringCenterId', displayName: 'Monitoring Center' },
      { field: 'monitoringCenterLocationId', displayName: 'Monitoring Center Location' },
    ]
    for (const { field, displayName } of requiredFields) {
      if (!formData[field]) {
        showToast(`${displayName} is required.`, 'danger')
        return false
      }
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
      await assignDevice(cleanedData)
      showToast('Device Assisgned successfully', 'success')
      onDeviceUpdated() // Notify the parent component
      onClose()
      resetForm()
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
  }
  const serialNumbersArray = Array.from(deviceSerialNumbers?.values() || []).map(
    (item) => item?.[1] || '',
  )
  return (
    <>
      {renderToasts}
      <CModal
        visible={isVisible}
        onClose={handleModalClose}
        alignment="center"
        backdrop="static"
        className={isModalVisible ? 'dimmed-modal' : ''}
      >
        <CModalHeader className="border-0">
          <h5 className="modal-title">Assign Device</h5>
        </CModalHeader>
        <CModalBody>
          <CForm>
            {!global && (
              <>
                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>
                      Device<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.deviceType}
                      name="deviceType"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                  <CCol>
                    <CFormLabel>
                      Device Serial No<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.serialNumber}
                      name="serialNumber"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                </CRow>

                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>
                      MAC Address<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.macId}
                      name="macId"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                  <CCol>
                    <CFormLabel>
                      Device Status<span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      required
                      value={formData.status}
                      name="status"
                      onChange={handleInputChange}
                      disabled
                    />
                  </CCol>
                </CRow>
              </>
            )}

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>
                  Practice<span className="text-danger">*</span>
                </CFormLabel>
                <Select
                  className="mb-3 dark-dropdown-select"
                  classNamePrefix="custom-select"
                  options={practiceOptions}
                  value={preselectedValue || null}
                  onChange={handlePracticeChange}
                  placeholder="Select Practice"
                  isSearchable={true} // Enables search
                  styles={{
                    menuList: (provided) => ({
                      ...provided,
                      maxHeight: '140px', // ~4 items * 40px each
                      overflowY: 'auto',
                    }),
                  }}
                />
              </CCol>
              <CCol>
                <CFormLabel>
                  Practice Location<span className="text-danger">*</span>
                </CFormLabel>
                <Select
                  className="mb-3 dark-dropdown-select"
                  classNamePrefix="custom-select"
                  options={practiceLocationOptions}
                  value={preselectedPracticeLocationValue || null}
                  onChange={handlePracticeLocationChange}
                  placeholder="Select Location"
                  isSearchable={true} // Enables search
                  styles={{
                    menuList: (provided) => ({
                      ...provided,
                      maxHeight: '140px', // ~4 items * 40px each
                      overflowY: 'auto',
                    }),
                  }}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol>
                <CFormLabel>
                  Monitoring Center<span className="text-danger">*</span>
                </CFormLabel>
                <Select
                  className="mb-3 dark-dropdown-select"
                  classNamePrefix="custom-select"
                  options={monitoringCenterOptions}
                  value={preselectedMonitoringValue || null}
                  onChange={handleMonitoringCenterChange}
                  placeholder="Select Monitoring Center"
                  isSearchable={true} // Enables search
                  styles={{
                    menuList: (provided) => ({
                      ...provided,
                      maxHeight: '140px', // ~4 items * 40px each
                      overflowY: 'auto',
                    }),
                  }}
                />
              </CCol>
              <CCol>
                <CFormLabel>
                  Monitoring Center Location<span className="text-danger">*</span>
                </CFormLabel>
                <Select
                  className="mb-3 dark-dropdown-select"
                  classNamePrefix="custom-select"
                  options={monitoringCenterLocationOptions}
                  value={preselectedMonitoringLocationValue || null}
                  onChange={handleMonitoringCenterLocationChange}
                  placeholder="Select Monitoring Center Location"
                  isSearchable={true} // Enables search
                  styles={{
                    menuList: (provided) => ({
                      ...provided,
                      maxHeight: '140px', // ~4 items * 40px each
                      overflowY: 'auto',
                    }),
                  }}
                />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton
            color="white"
            style={{ width: '150px', border: '1px solid black' }}
            onClick={handleModalClose}
          >
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '150px' }} onClick={handleSubmit}>
            Confirm
          </CButton>
        </CModalFooter>
      </CModal>
      <EditModel
        isVisible={isModalVisible}
        onClose={cancelEdit}
        confirmEdit={confirmEdit}
        text={`Are you sure you want to edit the ${
          serialNumbersArray.length > 1 ? 'devices' : 'device'
        } with ${
          serialNumbersArray.length > 1 ? 'serial numbers' : 'serial number'
        }: ${serialNumbersArray.filter(Boolean).join(', ')}?`}
      />
    </>
  )
}

export default AssignDeviceModal
