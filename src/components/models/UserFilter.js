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
  CCol,
} from '@coreui/react-pro';
import DateRangePicker from '../DateRangePicker';
import { getPractice ,getMonitoringCenter} from 'src/service/admin.js'
const UserFilterModal = ({ isVisible, onClose, filters, onFilterChange,onSave }) => {
  const [practiceOptions, setPracticeOptions] = useState([])
  const [monitoringOptions, setMonitoringOptions] = useState([])

const userTypeOptions = [
  { label: 'Device Admin', value: 'device_admin' },
  { label: 'Practice Admin', value: 'practice_admin' },
  {label:'Physician',value:'physician'},
  {label:'Physician Assistant',value:'physician_assistant'},
  {label:'Technician',value:'technician'}
];


const fetchPracticeNames = async () => {
  const practiceData = await getPractice()
  const practiceOptions = practiceData.map(item => item.name) 
  setPracticeOptions(practiceOptions)
}

const fetchMonitoringCenter = async () => {
  const response = await getMonitoringCenter()
  setMonitoringOptions(response.map(item => item.name))
}
useEffect(() => {
  fetchPracticeNames()
  fetchMonitoringCenter()
}, [])

  const handleChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value });
  };

  const handleCheckboxChange = (filterKey) => {
    onFilterChange({ ...filters, [filterKey]: !filters[filterKey] });
  };

  const handleSave = () => {
    onSave(); // Apply filters when Save is clicked
  };

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="end" size="md">
      <CModalHeader></CModalHeader>
      <CModalBody>
        <CRow className="mb-3 d-flex justify-content-between">
          <CCol>
            <CModalTitle className="font-weight-bold">Filter</CModalTitle>
          </CCol>
          <CCol className="text-end">
            <span
              onClick={() => onFilterChange({ userType: '', isUserTypeChecked: false,practice:'',monitoring:'',isPracticeChecked:false ,isMonitoringChecked:false})}
              style={{ cursor: 'pointer', color: '#407bff' }}
            >
              Reset all
            </span>
          </CCol>
        </CRow>

        <CRow className="mb-3">
  <CCol>
    <CFormCheck
      // label={<span className="font-weight-bold">User Type</span>}
      checked={filters.isUserTypeChecked}
      onChange={() => handleCheckboxChange('isUserTypeChecked')}
      style={{ borderColor: 'black' }} 
    />
    {/* Only render the label and dropdown side by side when the checkbox is checked */}
      <CRow className="mb-3">
        <CCol xs="4"> {/* Set width for the label */}
          <label className="font-weight-bold">User Type</label>
        </CCol>
        <CCol xs="8"> {/* Set width for the dropdown */}
          <CFormSelect
            aria-label="User Type"
            value={filters.userType}
            onChange={(e) => handleChange('userType', e.target.value)}
            disabled={!filters.isUserTypeChecked} 
          >
            <option value="">Select one</option>
            {userTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </CFormSelect>
        </CCol>
      </CRow>
  </CCol>
</CRow>


         {/* Practice */}
         <CRow className="mb-3">
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Practice</span>}
              checked={filters.isPracticeChecked}
              onChange={() => handleCheckboxChange('isPracticeChecked')}
              style={{ borderColor: 'black' }} 
            />
              <CFormSelect
                aria-label="Practice"
                value={filters.practice}
                onChange={(e) => handleChange('practice', e.target.value)}
                disabled={!filters.isPracticeChecked} // Disable when checkbox is not checked
              >
                
                <option value="">Select one</option>
                {practiceOptions.map((practiceName, index) => (
              <option key={index} value={practiceName}>
                {practiceName}
              </option>
            ))}
              </CFormSelect>
          </CCol>
          <CCol>
            <CFormCheck
              label={<span className="font-weight-bold">Monitoring Center</span>}
              checked={filters.isMonitoringChecked}
              onChange={() => handleCheckboxChange('isMonitoringChecked')}
              style={{ borderColor: 'black' }} 
            />
              <CFormSelect
                aria-label="Monitoring Center"
                value={filters.monitoring}
                onChange={(e) => handleChange('monitoring', e.target.value)}
                disabled={!filters.isMonitoringChecked} // Disable when checkbox is not checked
              >
                <option value="">Select one</option>
                {monitoringOptions.map((monitoringName, index) => (
              <option key={index} value={monitoringName}>
                {monitoringName}
              </option>
            ))}
              </CFormSelect>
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
  );
};

export default UserFilterModal;
