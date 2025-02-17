import React, { useEffect, useState } from 'react'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormSelect,
  CRow,
  CCol,
  CFormInput,
  CFormCheck,
} from '@coreui/react-pro'
import Select from 'react-select'
import { getPatientFilterDatas } from '../../../service/technician'
import DateRangePicker from '../../DateRangePicker'

const PatientFilterModal = ({
  isVisible,
  onClose,
  filters,
  onFilterChange,
  onSave,
  pageView,
}) => {
  // const headingStyle = {
  //   marginBottom: '8px',
  //   display: 'block',
  //   // fontWeight: 'bold',
  //   // fontSize: '14px',
  //   fontWeight: 600,
  //   color: '#98A0B4',
  // }

  // const toggleContainerStyle = {
  //   display: 'flex',
  //   borderRadius: '20px',
  //   overflow: 'hidden',
  //   border: '1px solid #F2F4F7',
  //   width: '100%',
  //   cursor: 'pointer',
  //   backgroundColor: '#F2F4F7',
  // }

  // const optionStyle = {
  //   flex: 1,
  //   textAlign: 'center',
  //   padding: '8px',
  //   fontWeight: 'bold',
  //   fontSize: '14px',
  // }

  // const selectedStyle = {
  //   ...optionStyle,
  //   backgroundColor: '#407BFF',
  //   color: '#fff',
  //   borderRadius: '20px',
  //   transition: 'background-color 0.3s, color 0.3s',
  // }

  // const unselectedStyle = {
  //   ...optionStyle,
  //   backgroundColor: '#F2F4F7',
  //   color: '#6f737a',
  // }

  const [practices, setPractices] = useState([])
  const [deviceTypes, setDeviceTypes] = useState([])
  const [monitoringStatus, setMonitoringStatus] = useState(
    pageView === 'MCT' ? '' : pageView === 'HOLTER' ? 'ongoing' : 'ongoing',
  )
  const [reportStatus, setReportStatus] = useState('active')
  const [selectedDevice, setSelectedDevice] = useState(filters.deviceType || '')
  const [selectedPractice, setSelectedPractice] = useState(filters.practice || '')

  useEffect(() => {
    const fetchFilterDatas = async () => {
      const res = await getPatientFilterDatas()
      const dataToFilter = res.data
      const formattedData = dataToFilter.practice.flatMap((practice) =>
        practice.PracticeLocations.map((location) => ({
          practiceid: practice.id,
          practicename: practice.name,
          practicelocationid: location.id,
          locationname: location.name,
        }))
      );
      if (dataToFilter) {
        setDeviceTypes(
          dataToFilter.deviceTypes.map((deviceType) => ({
            label: deviceType.name,
            value: deviceType.id,
          }))
        )
        setPractices(
          formattedData.map((practice) => ({
            label: `${practice.practicename} (${practice.locationname})`,
            value: practice.practicelocationid,
          }))
        )
      }
    }
    fetchFilterDatas()
  }, [])

  const updateFilters = (updates) => {
    const updatedFilters = {
      ...filters,
      monitoringStatus,
      reportStatus,
      deviceType: selectedDevice,
      practice: selectedPractice,
      ...updates
    }
    onFilterChange(updatedFilters)
  }

  const handleReset = () => {
    setMonitoringStatus('ongoing')
    setReportStatus('active')
    setSelectedDevice('')
    setSelectedPractice('')
    onFilterChange({})
  }

  const handleDeviceChange = (selectedOption) => {
    const deviceValue = selectedOption?.value || ''
    setSelectedDevice(deviceValue)
    updateFilters({ deviceType: deviceValue })
  }

  const handlePracticeChange = (selectedOption) => {
    const practiceValue = selectedOption?.value || ''
    setSelectedPractice(practiceValue)
    updateFilters({ practice: practiceValue })
  }

  const handleCheckboxChange = (filterKey) => {
    const updatedFilters = { 
      ...filters, 
      [filterKey]: !filters[filterKey] 
    }
    onFilterChange(updatedFilters)

    // Reset the corresponding select value when unchecking
    if (!updatedFilters[filterKey]) {
      if (filterKey === 'isDeviceChecked') {
        setSelectedDevice('')
        updateFilters({ deviceType: '' })
      } else if (filterKey === 'isPracticeChecked') {
        setSelectedPractice('')
        updateFilters({ practice: '' })
      }
    }
  }

  const handleChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value });
  };

  const handleSave = () => {
    const filtersToSend = {
      monitoringStatus,
      reportStatus,
      deviceType: filters.isDeviceChecked ? selectedDevice : null,
      practice: filters.isPracticeChecked ? selectedPractice : null,
      isDeviceChecked: filters.isDeviceChecked,
      isPracticeChecked: filters.isPracticeChecked
    }
    onFilterChange(filtersToSend)
    onSave()
    handleClose()
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  return (
    <>
      <CModal visible={isVisible} onClose={handleClose} alignment="center" size="sm">
        <CModalHeader></CModalHeader>
        <CModalBody>
      <CRow className="mb-3 d-flex justify-content-between">
        <CCol>
          <CModalTitle style={{ fontWeight: 600 }}>Filter</CModalTitle>
        </CCol>
        <CCol className="text-end">
          <span 
            onClick={handleReset} 
            style={{ cursor: 'pointer', color: '#407bff' }}
          >
            Reset all
          </span>
        </CCol>
      </CRow>

      <CRow className="mb-3">
        <CCol>
          <CFormCheck
            label={<span className="font-weight-bold">Device</span>}
            checked={filters.isDeviceChecked}
            onChange={() => handleCheckboxChange('isDeviceChecked')}
            style={{ borderColor: 'black' }}
          />
          <Select
            id="Device"
            value={deviceTypes.find(option => option.value === selectedDevice) || null}
            options={deviceTypes}
            onChange={handleDeviceChange}
            isDisabled={!filters.isDeviceChecked}
            placeholder="Select device"
            isSearchable
            className="mb-3 dark-dropdown-select"
            classNamePrefix="custom-select"
          />
        </CCol>
      </CRow>

      <CRow className="mb-3">
        <CCol>
          <CFormCheck
            label={<span className="font-weight-bold">Practice</span>}
            checked={filters.isPracticeChecked}
            onChange={() => handleCheckboxChange('isPracticeChecked')}
            style={{ borderColor: 'black' }}
          />
          <Select 
            id="Practice"
            value={practices.find(option => option.value === selectedPractice) || null}
            options={practices}
            onChange={handlePracticeChange}
            isDisabled={!filters.isPracticeChecked}
            placeholder="Select Practice"
            isSearchable
            className="mb-3 dark-dropdown-select"
            classNamePrefix="custom-select"
          />
        </CCol>
      </CRow>

      <CRow className="mb-3">
        <CCol>
          <CFormCheck
            label={<span className="font-weight-bold">Created Date</span>}
            checked={filters.isCreatedDateChecked}
            onChange={() => handleCheckboxChange('isCreatedDateChecked')}
            style={{ borderColor: 'black' }}
          />
          {filters.isCreatedDateChecked && (
              <DateRangePicker
                dateRange={filters.createdDateRange}
                setDateRange={(range) => handleChange('createdDateRange', range)}
                disabled={!filters.isCreatedDateChecked}
              />
          )}
        </CCol>
      </CRow>

      {pageView === 'HOLTER' && (
      <CRow className="mb-3">
        <CCol>
          <span className="heading">Monitoring Status</span>
          <div className="toggle-container">
            <div
              className={`toggle-option ${monitoringStatus === 'ongoing' ? 'selected' : 'unselected'}`}
              onClick={() => {
                setMonitoringStatus('ongoing');
                updateFilters({ monitoringStatus: 'ongoing' });
              }}
            >
              On-going
            </div>
            <div
              className={`toggle-option ${monitoringStatus === 'completed' ? 'selected' : 'unselected'}`}
              onClick={() => {
                setMonitoringStatus('completed');
                updateFilters({ monitoringStatus: 'completed' });
              }}
            >
              Completed
            </div>
          </div>
        </CCol>
      </CRow>
    )}

    <CRow className="mb-3">
      <CCol>
        <span className="heading">Report Status</span>
        <div className="toggle-container">
          <div
            className={`toggle-option ${reportStatus === 'active' ? 'selected' : 'unselected'}`}
            onClick={() => {
              setReportStatus('active');
              updateFilters({ reportStatus: 'active' });
            }}
          >
            Active
          </div>
          <div
            className={`toggle-option ${reportStatus === 'inactive' ? 'selected' : 'unselected'}`}
            onClick={() => {
              setReportStatus('inactive');
              updateFilters({ reportStatus: 'inactive' });
            }}
          >
            In-Active
          </div>
        </div>
      </CCol>
    </CRow>

    </CModalBody>
        <CModalFooter className="d-flex justify-content-center" style={{ gap: '16px', padding: 8 }}>
          <CButton
            color=""
            style={{ border: '1px solid #98A0B4', width: '40%', padding: '4px 0' }}
            onClick={handleClose}
          >
            Cancel
          </CButton>
          <CButton color="primary" style={{ width: '40%', padding: '4px 0' }} onClick={handleSave}>
            Save
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default PatientFilterModal
