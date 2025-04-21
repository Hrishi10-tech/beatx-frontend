const patientColumns = [
  // {key: 'select', label: '' },
  { key: 'studyId', label: 'Study ID', _props: { className: 'sticky-header' } },
  { key: 'fullname', label: 'Patient Name', _props: { className: 'sticky-header' } },
  { key: 'physicianName', label: 'Physician', _props: { className: 'sticky-header' } },
  { key: 'practiceName', label: 'Practice Name', _props: { className: 'sticky-header' } },
  { key: 'practiceLocation', label: 'Practice Location' },
  { key: 'practiceContact', label: 'Practice Contact No' },
  { key: 'physicianAssistant', label: 'Physician Assistant' },
  { key: 'device', label: 'Device' },
  // {key:'monitoringStatus',label:'Monitoring Status'},
  { key: 'reportStatus', label: 'Report Status' },
  { key: 'startDate', label: 'Start Date' },
  { key: 'endDate', label: 'End Date' },
  { key: 'ecgData', label: 'ECG Data' },
  { key: 'action', label: 'Action' },
  { key: 'reportUpload', label: 'Report' },
]

export default patientColumns
