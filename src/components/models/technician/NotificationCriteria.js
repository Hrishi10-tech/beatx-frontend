import React, { useEffect, useState } from 'react'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CTabList,
  CTabContent,
  CTabPanel,
  CTab,
  CTable,
  CTableRow,
  CTableHead,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CTabs,
  CFormCheck,
} from '@coreui/react-pro'
import { getMCTPatientsByid } from '../../../service/technician'
import { Divide } from 'lucide-react'

const NotificationCriteria = ({ isVisible, onClose, patientId }) => {
  const [data, setData] = useState([])
  const [rows, setRows] = useState([])

  // Fetch data from the API
  const getData = async () => {
    try {
      const res = await getMCTPatientsByid(patientId)

      const notificationCriteria = res?.data?.properties?.notificationCriteria || {}
      setData(notificationCriteria)
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  // Process emergent notification data
  const fetchData = () => {
    const emergentNotifications = data.emergentNotification || {}

    const processedRows = Object.entries(emergentNotifications).map(([key, value]) => {
      // Normalize the rate and duration values
      const rate =
        typeof value.rate === 'object'
          ? `Asymptomatic < ${value.rate.asymptomatic || 'N/A'}, Symptomatic < ${value.rate.symptomatic || 'N/A'} `
          : value.rate || 'N/A'

      const duration =
        typeof value.duration === 'object'
          ? `   Asymptomatic >/= ${value.duration.asymptomatic || 'N/A'} ,Symptomatic >/= ${value.duration.symptomatic || 'N/A'} `
          : value.duration || 'N/A'

      return {
        event: key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase()), // Format key to human-readable
        rate,
        duration,
        status: 'Active', // Example static status; replace with dynamic value if available
      }
    })

    setRows(processedRows)
  }

  useEffect(() => {
    getData()
  }, [isVisible])

  useEffect(() => {
    if (data) {
      fetchData()
    }
    return () => {
      setRows([])
    }
  }, [data])

  const [toggleState, setToggleState] = useState('EmergentNotification')

  const handleToggle = (state) => {
    setToggleState(state)
  }

  return (
    <CModal visible={isVisible} onClose={onClose} size="xl">
      <CModalHeader>
        <CModalTitle style={{ fontWeight: 600 }}>Notification Criteria</CModalTitle>
      </CModalHeader>
      <CModalBody>
        {/* Toggle Switch */}
        <div className="toggle-wrapper">
          <div className="toggle-container-nc">
            <div
              className={`toggle-option-nc ${toggleState === 'EmergentNotification' ? 'selected' : 'unselected'}`}
              onClick={() => setToggleState('EmergentNotification')}
            >
              Emergent Notification
            </div>
            <div
              className={`toggle-option-nc ${toggleState === 'NotificationCriteria' ? 'selected' : 'unselected'}`}
              onClick={() => setToggleState('NotificationCriteria')}
            >
              Notification Criteria
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {toggleState === 'EmergentNotification' ? (
          <CTabPanel className="p-3">
            <CTable>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell scope="col">Events</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Rate</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Duration</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Status</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {rows.map((row, index) => (
                  <CTableRow key={index}>
                    <CTableDataCell style={{ fontWeight: 500 }}>{row.event}</CTableDataCell>
                    <CTableDataCell>{row.rate}</CTableDataCell>
                    <CTableDataCell>{row.duration}</CTableDataCell>
                    <CTableDataCell>
                      <CFormCheck defaultChecked onClick={(e) => e.preventDefault()} />
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </CTabPanel>
        ) : (
          <CTabPanel className="p-3">
            <CTable>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell scope="col">Events</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Rate</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Duration</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Status</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {Object.keys(data).map((category, index) => {
                  if (category === 'mandatoryNotification') return null
                  return Object.keys(data[category]).map((item, index) => {
                    const value = data[category][item]
                    const rate =
                      value.rate && typeof value.rate === 'object'
                        ? `Asymptomatic < ${value.rate.asymptomatic || 'N/A'}
                       Symptomatic < ${value.rate.symptomatic || 'N/A'}`
                        : `${value.rate}` || 'N/A'
                    const duration =
                      value.duration && typeof value.duration === 'object'
                        ? `   Asymptomatic >/= ${value.duration.asymptomatic || 'N/A'}\r\n
                         Symptomatic >/= ${value.duration.symptomatic || 'N/A'} `
                        : value.duration || 'N/A'
                    return (
                      <CTableRow key={index}>
                        <CTableDataCell style={{ fontWeight: 500 }}>
                          {item
                            .replace(/([A-Z])/g, ' $1')
                            .replace(/^./, (str) => str.toUpperCase())}
                        </CTableDataCell>
                        <CTableDataCell> {rate}</CTableDataCell>
                        <CTableDataCell>{duration}</CTableDataCell>
                        <CTableDataCell>

                          <CFormCheck defaultChecked onClick={(e) => e.preventDefault()} />
                        </CTableDataCell>
                      </CTableRow>
                    )
                  })
                })}
              </CTableBody>
            </CTable>
          </CTabPanel>
        )}
      </CModalBody>
    </CModal>
  )
}

export default NotificationCriteria
