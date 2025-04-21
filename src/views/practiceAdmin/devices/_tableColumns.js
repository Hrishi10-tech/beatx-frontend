const deviceColumns = [
  { key: 'device', label: 'Device', _props: { className: 'sticky-header' } },
  { key: 'serialNumber', label: 'Serial Number', _props: { className: 'sticky-header' } },
  { key: 'physicianName', label: 'Physician', _props: { className: 'sticky-header' } },
  {
    key: 'physicainAssistantName',
    label: 'Physician Assistant',
    _props: { className: 'sticky-header' },
  },
  { key: 'macId', label: 'Mac ID' },
  { key: 'manufacturingDate', label: 'Manufacturing Date' },
  { key: 'serviceDueDate', label: 'Service Due Date' },
  { key: 'status', label: 'Device Status' },
  { key: 'studyType', label: 'Study Type' },
  { key: 'studyStatus', label: 'Study Status' },
  { key: 'qrCode', label: 'QR Code' },
]

export default deviceColumns
