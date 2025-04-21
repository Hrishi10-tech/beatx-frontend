const patientColumns = [
  { key: 'name', label: 'Patient Name', _props: { className: 'sticky-header' } },
  { key: 'phone', label: 'Contact Number', _props: { className: 'sticky-header' } },
  { key: 'physicianName', label: 'Physician', _props: { className: 'sticky-header' } },
  {
    key: 'physicainAssistantName',
    label: 'Physician Assistant',
    _props: { className: 'sticky-header' },
  },
  { key: 'deviceStatus', label: 'Device Status' },
  { key: 'device', label: 'Device' },
  { key: 'deviceSerialNumber', label: 'Serial Number' },
  { key: 'studyType', label: 'Study Type' },
  { key: 'studyStatus', label: 'Study Status' },
  { key: 'createdBy', label: 'Created By' },
  { key: 'createdAt', label: 'Created Date' },
  { key: 'modifiedBy', label: 'Modified By' },
  { key: 'updatedAt', label: 'Updated At' },
]

export default patientColumns
