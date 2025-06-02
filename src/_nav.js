import { cilUser } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { CNavItem } from '@coreui/react-pro'
import {
  UserCog,
  Hospital,
  HeartPulse,
  LayoutDashboard,
  Layers,
  CalendarClock,
  ClockAlert,
  UserRound, 
  Activity
} from 'lucide-react'

export const getUserNav = (userRole) => [
  ...(userRole === 'super_admin'
    ? [
        {
          component: CNavItem,
          name: 'Dashboard',
          to: '/superAdmin/dashboard',
          icon: <LayoutDashboard size={20} strokeWidth={1.5} style={{ marginRight: '12px' }} />,
        },
        {
          component: CNavItem,
          name: 'User Account',
          to: '/superAdmin/userAccount',
          icon: <UserCog size={20} strokeWidth={1.5} style={{ marginRight: '12px' }} />,
        },
        {
          component: CNavItem,
          name: 'Device',
          to: '/device',
          icon: <Layers size={20} strokeWidth={1.5} style={{ marginRight: '12px' }} />,
        },
        {
          component: CNavItem,
          name: 'Practice',
          to: '/superAdmin/Practice',
          icon: <Hospital size={20} strokeWidth={1.5} style={{ marginRight: '12px' }} />,
        },
        {
          component: CNavItem,
          name: 'Monitoring Center',
          to: '/superAdmin/MonitoringCenter',
          icon: <HeartPulse size={20} strokeWidth={1.5} style={{ marginRight: '12px' }} />,
        },
      ]
    : []),
  ...(userRole === 'device_admin'
    ? [
        {
          component: CNavItem,
          name: 'Device',
          to: '/device',
          icon: <Layers size={20} strokeWidth={1.5} style={{ marginRight: '12px' }} />,
        },
      ]
    : []),
  ...(userRole === 'practice_admin'
    ? [
        {
          component: CNavItem,
          name: 'Patients',
          to: '/practice/patients',
          icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
        },
        {
          component: CNavItem,
          name: 'Devices',
          to: '/practice/devices',
          icon: <Layers size={20} strokeWidth={1.5} style={{ marginRight: '12px' }} />,
        },
      ]
    : []),
  ...(userRole === 'technician'
    ? [
        {
          component: CNavItem,
          name: 'MCT',
          to: '/technician/mct',
          icon: <ClockAlert customClassName="nav-icon" style={{ marginRight: '12px' }} />,
        },
        {
          component: CNavItem,
          name: 'Holter',
          to: '/technician/holter',
          icon: <CalendarClock customClassName="nav-icon" style={{ marginRight: '12px' }} />,
        },
      ]
    : []),
    ...(userRole === 'physician'
      ? [
          {
            component: CNavItem,
            name: 'Patient',
            to: '/physician/patients',
            icon: <UserRound customClassName="nav-icon" style={{ marginRight: '12px' }} />,
          },
          {
            component: CNavItem,
            name: 'Patient Monitoring',
            to: '/physician/patientMonitoring',
            icon: <Activity customClassName="nav-icon" style={{ marginRight: '12px' }} />,
          },
        ]
      : []),
]
