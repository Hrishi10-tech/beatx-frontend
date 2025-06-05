import React from 'react'
import EcgGraph from './views/technician/mct/EcgGraph'
import EcgList from './views/technician/mct/EcgList'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const SuperAdmin = React.lazy(() => import('./views/superAdmin/userAccount/UserAccount'))
const Practice = React.lazy(() => import('./views/superAdmin/practice/Practice'))
const MonitoringCenter = React.lazy(
  () => import('./views/superAdmin/MonitoringCenter/MonitoringCenter'),
)
const DeviceAdmin = React.lazy(() => import('./views/deviceAdmin/device'))
const PracticeAdmin = React.lazy(() => import('./views/practiceAdmin/patients/Patient'))
const Device = React.lazy(() => import('./views/practiceAdmin/devices/Device'))
const TechnicianHolter = React.lazy(() => import('./views/technician/holter/holterPatientList'))
const Technicianmct = React.lazy(() => import('./views/technician/mct/mctPatientList'))
const physicianPatient = React.lazy(() => import('./views/physician/patients/patientList'))
const physicianMonitoring = React.lazy(
  () => import('./views/physician/patientMonitoring/patientMonitoringList'),
)

const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

const routes = [
  { path: '/', exact: true, name: 'Home', element: DefaultLayout },
  {
    path: '/superAdmin/dashboard',
    name: 'Admin Dashboard',
    element: Dashboard,
  },
  {
    path: '/superAdmin/userAccount',
    name: 'User Account',
    element: SuperAdmin,
  },
  {
    path: '/superAdmin/Practice',
    name: 'Practice',
    element: Practice,
  },
  {
    path: '/superAdmin/MonitoringCenter',
    name: 'MonitoringCenter',
    element: MonitoringCenter,
  },
  {
    path: '/device',
    name: 'Devices',
    element: DeviceAdmin,
  },
  {
    path: '/practice/patients',
    name: 'Patients',
    element: PracticeAdmin,
  },
  {
    path: '/practice/devices',
    name: 'Devices',
    element: Device,
  },
  {
    path: '/technician/holter',
    name: 'Holter',
    element: TechnicianHolter,
  },
  {
    path: '/physician/patients',
    name: 'Patients',
    element: physicianPatient,
  },
  {
    path: '/physician/patientMonitoring',
    name: 'Patient Monitoring',
    element: physicianMonitoring,
  },
  {
    path: '/technician/mct',
    name: 'MCT',
    element: Technicianmct,
  },
  {
    path: '/technician/mct/view',
    name: 'MCT',
    element: EcgList,
  },
  {
    path: '/technician/mct/view/graph',
    name: 'MCT',
    element: EcgGraph,
  },
  {
    path: '/physician/patients',
    name: 'Patients',
    element: physicianPatient,
  },
  {
    path: '/physician/patientMonitoring',
    name: 'Patient Monitoring',
    element: physicianMonitoring,
  },
]

export default routes
