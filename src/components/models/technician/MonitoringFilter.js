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
import DateRangePicker from 'src/components/DateRangePicker';
import { getMonitoringCenter } from 'src/service/admin'
const MonitoringCenterFilterModal = ({ isVisible, onClose, filters, onFilterChange,onSave }) => {
  const [monitoringCenterOptions,setMonitoringCenterOptions]=useState([])

 const fetchMonitoringCenter = async () => {
    const response = await getMonitoringCenter()
    setMonitoringCenterOptions(
      response.map(monitoringCenter => ({ label: monitoringCenter.name, value: monitoringCenter.id }))
    )
  }

useEffect(() => {
    if(isVisible){
        fetchMonitoringCenter()
    }
}, [isVisible])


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
              onClick={() => {onFilterChange({ monitoringCenter: '', isMonitoringCenterChecked: false,isCreatedDateChecked: false,createdDateRange: [],isupdatedDateChecked:'',updatedDateRange:[]})}}
              style={{ cursor: 'pointer', color: '#407bff' }}
            >
              Reset all
            </span>
          </CCol>
        </CRow>

        <CRow className="mb-3">
  <CCol>
    <CFormCheck
      label={<span className="font-weight-bold">Monitoring Center</span>}
      checked={filters.isMonitoringCenterChecked}
      onChange={() => handleCheckboxChange('isMonitoringCenterChecked')}
      style={{ borderColor: 'black' }} 
    />
           <Select
    id="MonitoringCenter"
    value={monitoringCenterOptions.find(option => option.value === filters.monitoringCenter) || null}
    options={monitoringCenterOptions}
    onChange={(selectedOption) => handleChange('monitoringCenter', selectedOption?.value)}
    isDisabled={!filters.isMonitoringCenterChecked}
    placeholder="Select Monitoring Center"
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

export default MonitoringCenterFilterModal;
