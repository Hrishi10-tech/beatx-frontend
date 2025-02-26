const monitoringCenterColumns=[
    {key: 'monitoringCenterName', label: 'Monitoring Center Name' },
    {key:'monitoringCenterLocationName', label:'Monitoring Center Location Name'},
    {key:'primaryContactName',label:'Primary Contact Name'},
    {key:'emailId',label:'Email Id'},
    {
        key: 'deviceCounts',
        label: 'Assigned Devices',
        subColumns: [
          { key: 'iBeat Lite', label: 'iBeat Lite' },
          { key: 'iBeat Pro', label: 'iBeat Pro' },
          { key: 'iBeat Ultra', label: 'iBeat Ultra' },
        ],
      },
    
    {key:'createdDate',label:'Created Date'},
    {key:'updatedDate',label:'Updated Date'},
    {
        key:'action',
        label:'Action'
    }
]

export default monitoringCenterColumns