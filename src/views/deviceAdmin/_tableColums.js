
  const userRole = sessionStorage.getItem('role') 

  let deviceColumns = [
      { key: 'deviceType', label: 'Device' },
      { key: 'serialNumber', label: 'Serial Number' },
      { key: 'macId', label: 'Mac ID' },
      { key: 'manufactureDt', label: 'Manufacturing Date' },
      { key: 'serviceDueDt', label: 'Service Due Date' },
      { key: 'status', label: 'Device Status' },
      { key:'studyStatus', label:'Study Status'},
      { key:'practice', label:'Practice'},
      {key:'monitoringCenter',label:'Monitoring Center'},
      { key: 'qrCode', label: 'QR Code' }
    ]
    // Check if the user role is 'superAdmin' and add the 'Action' column
    if (userRole === 'super_admin') {
      deviceColumns.unshift({ key: 'select', label: '' }); // Add 'select' column at the beginning
      deviceColumns.push({ key: 'action', label: 'Action' }); // Add 'action' column at the end
    }
  export default deviceColumns