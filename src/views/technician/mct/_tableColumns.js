import CIcon from '@coreui/icons-react'
import { cilInfo } from '@coreui/icons';
import '../mct-smart-table/CustomTable.css'
// import CustomTable from '../mct-smart-table/CustomTable';


const patientColumns=[
    // {key: 'select', label: '' },
    {key:'studyId',label:'Study ID', _props: { className: 'sticky-header' }},
    {key:'fullname', label:'Patient Name'},
    {key:'physicianName',label:'Physician'},
    {key:'physicianContactNo',label:'Physician Contact No'},
    {key:'physicianAssistant',label:'Physician Assistant'},
    {key:'device',label:'Device'},
    // {key:'monitoringStatus',label:'Monitoring Status'},
    {key:'reportStatus',label:'Report Status'},
    {key:'startDate',label:'Start Date'},
    {key:'endDate',label:'End Date'},
    {key:'ecgData',label:'ECG Data'},
    {key:'action',label:'Action'},
    {key:'reportUpload',label:'Report'},
]

export default patientColumns