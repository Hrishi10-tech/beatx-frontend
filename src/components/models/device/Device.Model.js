import React, { useEffect, useState } from 'react'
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
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { createDevice, getDeviceType } from '../../../service/device'

const AddDeviceModal = ({ isVisible, onClose }) => {
  const [manufactureDate, setmanufactureDate] = useState()
  const [serviceDueDate, setServiceDueDate] = useState()
  const [deviceTypes, setDeviceTypes] = useState([])
  const [macId, setMacId] = useState('')

  const adminid = sessionStorage.getItem('id')
  if (!adminid) {
    console.log('no id found')
  }

  // const [AddDeviceNameModalVisiable, setAddDeviceNameModalVisiable] = useState(false)

  const [data, setData] = useState({
    deviceTypeId: null,
    device_serial_no: '',
    model_no: '',
  })

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value })
  }

  const handleMacIdChange = (e) => {
    const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
    const formatted = value.match(/.{1,2}/g)?.join(':') || value

    setMacId(formatted)
  }

  const formdata = {
    deviceTypeId: data.deviceTypeId,
    name: data.device_serial_no,
    qrCode:data.device_serial_no,
    serialNumber: data.device_serial_no,
    macId: macId,
    modelNumber: data.model_no,
    serviceDueDt: serviceDueDate,
    manufactureDt: manufactureDate,
    createdBy: adminid,
    updatedBy: adminid,
    status: 'Un-Assigned - In-active',
  }

  // create a new Device
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (macId.length !== 17) {
      alert('MAC ID must be exactly 17 characters long')
      return
    }
    try {
      await createDevice(formdata);
      onClose()
      window.location.reload();
    } catch (error) {
      console.log(error)
    }
  }

  // calculate service due date

  const serviceDueDateCalculate = (manufactureDate) => {
    if (manufactureDate) {
      const date = new Date(manufactureDate)
      date.setFullYear(date.getFullYear() + 2)
      return date.toISOString().split('T')[0]
    }
    return null
  }

  const handleMenufactureDateChange = (date) => {
    setmanufactureDate(date)

    const dueDate = serviceDueDateCalculate(date)
    setServiceDueDate(dueDate)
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

  const handleDeviceTypeChange = (e) => {
    const selectedDeviceId = parseInt(e.target.value)
    setData({ ...data, deviceTypeId: selectedDeviceId }) // Update the correct state
  }

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="lg">
      <CForm onSubmit={handleSubmit}>
        <CModalHeader className="border-0">
          <img
            src="/src/assets/emojis/ecg_wave.svg"
            alt="ecg_wave"
            className="border py-3 px-2 m-2 rounded"
          />
          <h5 className="modal-title">Add New Device</h5>
          {/* <AddDeviceNameModal
            isVisible={AddDeviceNameModalVisiable}
            onClose={() => setAddDeviceNameModalVisiable(false)}
            updatedData={getAllDeviceType}
          /> */}
        </CModalHeader>
        <CModalBody>
          {/* device select field*/}
          <CRow className="mb-3 align-items-center">
            <CCol xs={5} className="d-flex align-items-center gap-2">
              <CFormLabel className="d-flex">
                Device <span className="text-danger">*</span>
              </CFormLabel>
            </CCol>
            <CCol xs={7} className="d-flex gap-2">
              <CFormSelect onChange={handleDeviceTypeChange} name="deviceTypeId" required>
              <option>Select one</option>
                {deviceTypes?.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </CFormSelect>
              {/* <CButton
                className="bg-white border border-primary rounded-circle w-30 h-30"
                onClick={() => setAddDeviceNameModalVisiable(true)}
              >
                <CIcon icon={cilPlus} />
              </CButton> */}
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
                name="device_serial_no"
                onChange={handleChange}
                value={data.device_serial_no}
                required
                maxLength={7}
                pattern="[A-Za-z0-9]{7}"
                title="Device Serial No should be 7 characters long and only contain uppercase letters and numbers"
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
                onChange={handleMenufactureDateChange}
                className="form-control"
                showIcon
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
              <DatePicker selected={serviceDueDate} className="form-control" showIcon required />
            </CCol>
          </CRow>

          <CRow className="mb-3">
            <CCol sm={5}>
              <CFormLabel className="text-bold ">
                Model Number <span className="text-danger">*</span>{' '}
              </CFormLabel>
            </CCol>
            <CCol sm={7}>
              <CFormInput
                placeholder="Model Number"
                name="model_no"
                onChange={handleChange}
                value={data.model_no}
                required
              />
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter className="d-flex justify-content-between">
          <CButton
            color="white"
            style={{ width: '40%', border: '1px solid black' }}
            onClick={onClose}
          >
            Cancel
          </CButton>
          <CButton color="primary" type="submit" style={{ width: '40%' }}>
            Confirm
          </CButton>
        </CModalFooter>
      </CForm>
    </CModal>
  )
}

export default AddDeviceModal
