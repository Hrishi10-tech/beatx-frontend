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
} from '@coreui/react-pro'
import { CopyPlus } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'

import 'react-datepicker/dist/react-datepicker.css'
import CreateModel from 'src/components/models/Create.js'
import useToast from 'src/utils/toast.js'

import { createDevice, getDeviceType } from '../../../service/device'

const AddDeviceModal = ({ isVisible, onClose, onDeviceCreated }) => {
  const [manufactureDate, setmanufactureDate] = useState()
  const [serviceDueDate, setServiceDueDate] = useState()
  const [deviceTypes, setDeviceTypes] = useState([])
  const [macId, setMacId] = useState('')
  const { showToast, renderToasts } = useToast()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [formData, setFormData] = useState({
    deviceTypeId: '',
    deviceSerialNo: '',
    modelNo: '',
  })

  const adminId = sessionStorage.getItem('id')

  const resetForm = () => {
    setFormData({ deviceTypeId: '', deviceSerialNo: '', modelNo: '' })
    setMacId('')
    setmanufactureDate(null)
    setServiceDueDate(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleMacIdChange = (e) => {
    const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
    const formatted = value.match(/.{1,2}/g)?.join(':') || value

    setMacId(formatted)
  }
  const calculateServiceDueDate = (date) => {
    if (date) {
      const dueDate = new Date(date)
      dueDate.setFullYear(dueDate.getFullYear() + 2)
      return dueDate
    }
    return null
  }

  const handleManufactureDateChange = (date) => {
    setmanufactureDate(date)
    setServiceDueDate(calculateServiceDueDate(date))
  }

  const validateFields = () => {
    const requiredFields = [
      { field: 'deviceTypeId', displayName: 'Device' },
      // { field: 'deviceSerialNo', displayName: 'Device Serial No' }
    ]

    for (const { field, displayName } of requiredFields) {
      const fieldValue = formData[field]

      // If field is empty (string or undefined/null), show required error
      if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
        showToast(`${displayName} is required.`, 'danger')
        return false
      }
    }

    if (macId.length !== 17) {
      showToast('MAC ID must be exactly 17 characters long', 'danger')
      return false
    }
    if (manufactureDate == null) {
      showToast('Enter Manufacture Date', 'danger')
      return false
    }
    if (serviceDueDate == null) {
      showToast('Enter Service Due Date', 'danger')
      return false
    }
    if (!formData.modelNo || formData.modelNo === 'Select One') {
      showToast('Model Number is required', 'danger')
      return false
    }
    return true
  }
  const handleSubmit = async () => {
    if (!validateFields()) return
    // Open confirmation modal
    setIsModalVisible(true)
  }

  const cancelCreate = () => {
    setIsModalVisible(false) // Close modal on cancel
    // setFormData(initialFormData);
  }

  // create a new Device
  const confirmCreate = async () => {
    if (!validateFields()) return

    const payload = {
      deviceTypeId: formData.deviceTypeId,
      name: formData.deviceSerialNo,
      // qrCode: formData.deviceSerialNo,
      serialNumber: formData.deviceSerialNo,
      macId,
      modelNumber: formData.modelNo,
      serviceDueDt: serviceDueDate?.toISOString().split('T')[0],
      manufactureDt: manufactureDate?.toISOString().split('T')[0],
      createdBy: adminId,
      updatedBy: adminId,
      status: 'Un-Assigned - In-active',
    }
    try {
      await createDevice(payload)
      showToast('Device Created SucessFully', 'success')
      onDeviceCreated()
      onClose()
      resetForm()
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
    } finally {
      // Close the confirmation modal
      setIsModalVisible(false)
    }
  }

  // get all device types
  const getAllDeviceType = async () => {
    const res = await getDeviceType()
    setDeviceTypes(res?.data)
  }
  useEffect(() => {
    if (isVisible) {
      getAllDeviceType()
    }
  }, [isVisible])

  return (
    <>
      {renderToasts}
      <CModal
        visible={isVisible}
        onClose={() => {
          onClose()
          resetForm()
        }}
        alignment="center"
        className={isModalVisible ? 'dimmed-modal' : ''}
        backdrop="static"
      >
        <CForm>
          <CModalHeader className="border-0 gap-2">
            <CopyPlus />
            <h5 className="modal-title">Add New Device</h5>
          </CModalHeader>
          <CModalBody>
            <CRow className="mb-3 align-items-center">
              <CCol xs={5} className="d-flex align-items-center gap-2">
                <CFormLabel className="d-flex">
                  Device <span className="text-danger">*</span>
                </CFormLabel>
              </CCol>
              <CCol xs={7} className="d-flex gap-2">
                <CFormSelect
                  name="deviceTypeId"
                  value={formData.deviceTypeId}
                  onChange={handleChange}
                  required
                >
                  <option>Select one</option>
                  {deviceTypes?.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>

            {/* device serial number */}
            <CRow className="mb-3">
              <CCol sm={5}>
                <CFormLabel className="text-bold ">
                  Device Serial No <span className="text-danger">*</span>{' '}
                </CFormLabel>
              </CCol>
              <CCol sm={7}>
                <CFormInput
                  placeholder="Device Serial No"
                  name="deviceSerialNo"
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/[^0-9]/g, '')
                  }}
                  onChange={handleChange}
                  value={formData.deviceSerialNo}
                  required
                  maxLength={7}
                  pattern="^\d{7}$"
                  title="Device Serial No should be 7 characters long and only contain numbers"
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol sm={5}>
                <CFormLabel className="text-bold ">
                  MAC ID <span className="text-danger">*</span>{' '}
                </CFormLabel>
              </CCol>
              <CCol sm={7}>
                <CFormInput
                  placeholder="MAC ID"
                  name="mac_id"
                  onChange={handleMacIdChange}
                  value={macId.toUpperCase()}
                  required
                  maxLength={17}
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol sm={5}>
                <CFormLabel className="text-bold ">
                  Manufacturing date <span className="text-danger">*</span>{' '}
                </CFormLabel>
              </CCol>
              <CCol sm={7} className="row m-0">
                <DatePicker
                  selected={manufactureDate}
                  onChange={handleManufactureDateChange}
                  className="form-control"
                  required
                />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol sm={5}>
                <CFormLabel className="text-bold ">
                  Service Due Date <span className="text-danger">*</span>{' '}
                </CFormLabel>
              </CCol>
              <CCol sm={7} className="row m-0">
                <DatePicker selected={serviceDueDate} className="form-control" required />
              </CCol>
            </CRow>

            <CRow className="mb-3">
              <CCol sm={5}>
                <CFormLabel className="text-bold">
                  Model Number <span className="text-danger">*</span>
                </CFormLabel>
              </CCol>
              <CCol sm={7}>
                <CFormSelect
                  name="modelNo"
                  onChange={handleChange}
                  value={formData.modelNo}
                  placeholder="Select One"
                  required
                >
                  <option value="Select One">Select One</option>
                  <option value="0000001">0000001</option>
                </CFormSelect>
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter className="d-flex justify-content-between">
            <CButton
              color="white"
              style={{ width: '40%', border: '1px solid black' }}
              onClick={() => {
                onClose()
                resetForm()
              }}
            >
              Cancel
            </CButton>
            <CButton color="primary" style={{ width: '40%' }} onClick={handleSubmit}>
              Confirm
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
      <CreateModel
        isVisible={isModalVisible}
        onClose={cancelCreate}
        confirmCreate={confirmCreate}
        cancelCreate={cancelCreate}
        text="Are you sure you want to create the device?"
      />
    </>
  )
}

export default AddDeviceModal
