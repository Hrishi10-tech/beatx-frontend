import React ,{useState,useEffect} from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormSelect,
  CFormCheck,
  CRow,
  CCol
} from '@coreui/react-pro';
import Select from 'react-select';
import DateRangePicker from '../DateRangePicker';
import { getPractice } from 'src/service/admin'
const PracticeFilterModal = ({ isVisible, onClose, filters, onFilterChange,onSave }) => {
  const [practiceOptions,setPracticeOptions]=useState([])
  const [studyStatus, setStudyStatus] = useState('');
  const [deviceStatus, setDeviceStatus] = useState('');

  const studyTypes = [
    { label: 'MCT', value: 'MCT' },
    { label: 'HOLTER', value: 'HOLTER' },
    { label: 'EX_HOLTER', value: 'EX_HOLTER' },
    { label: 'EVENT', value: 'EVENT' },
    { label: 'ELECTROCARDIOGRAM', value: 'ELECTROCARDIOGRAM' }
  ]

const fetchDeviceType = async () => {
    const res = await getPractice()
    setDeviceType(res?.data)
  }

 const fetchPractices = async () => {
    const response = await getPractice()
    setPracticeOptions(
      response.map(practice => ({ label: practice.name, value: practice.id }))
    )
  }

useEffect(() => {
    if(isVisible){
        fetchPractices()
    }
}, [isVisible])

useEffect(() => {
    if (deviceStatus) {
      onFilterChange({ ...filters, deviceStatus })
    }
  }, [deviceStatus])

  useEffect(() => {
    if (studyStatus) {
      onFilterChange({ ...filters, studyStatus })
    }
  }, [studyStatus])

  const handleChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value });
  };

  const handleCheckboxChange = (filterKey) => {
    onFilterChange({ ...filters, [filterKey]: !filters[filterKey] });
  };

  const handleSave = () => {
    onSave(); // Apply filters when Save is clicked
  }
  return (
    <CModal visible={isVisible} onClose={onClose} alignment="end" size="sm">
      <CModalHeader></CModalHeader>
      <CModalBody>
        <CRow className="mb-3 d-flex justify-content-between">
          <CCol>
            <CModalTitle className="font-weight-bold">Filter</CModalTitle>
          </CCol>
          <CCol className="text-end">
            <span
              onClick={() => {onFilterChange({ practice: '', isPracticeChecked: false,isCreatedDateChecked: false,createdDateRange: [],isupdatedDateChecked:'',updatedDateRange:[]})}}
              style={{ cursor: 'pointer', color: '#407bff' }}
            >
              Reset all
            </span>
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
    value={practiceOptions.find(option => option.value === filters.practice) || null}
    options={practiceOptions}
    onChange={(selectedOption) => handleChange('practice', selectedOption?.value)}
    isDisabled={!filters.isPracticeChecked}
    placeholder="Select Practice"
    isSearchable
    className="mb-3"
    styles={{
      menu: (provided) => ({
        ...provided,
        maxHeight: 150,
        overflow:'hidden'
      }),
    }}
  />
        </CCol>
        </CRow>

        {/* Created Date Range */}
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
<CRow className="mb-3">
          {/* Modified Date Range */}
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Modified Date</span>}
              checked={filters.isupdatedDateChecked}
              onChange={() => handleCheckboxChange('isupdatedDateChecked')}
              style={{ borderColor: 'black' }} 
            />
            {filters.isupdatedDateChecked && (
              <DateRangePicker
                dateRange={filters.updatedDateRange}
                setDateRange={(range) => handleChange('updatedDateRange', range)}
              />
            )}
          </CCol>
        </CRow>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Cancel
        </CButton>
        <CButton color="primary" onClick={handleSave}>Save</CButton>
      </CModalFooter>
    </CModal>
  )
}

export default PracticeFilterModal;
