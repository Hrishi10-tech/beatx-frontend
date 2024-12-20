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

const NotificationCriteria = ({ isVisible, onClose }) => {
  const [data, setData] = useState([])
  const [rows, setRows] = useState([])

  // Fetch data from the API
  const getData = async () => {
    try {
      const res = await getMCTPatientsByid(1)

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

  return (
    <CModal visible={isVisible} onClose={onClose} size="xl">
      <CModalHeader>
        <CModalTitle style={{ fontWeight: 600 }}>Notification Criteria</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CTabs activeItemKey={1}>
          <CTabList variant="pills">
            <CTab
              aria-controls="emergent-notification"
              itemKey={1}
              style={{ fontWeight: 500, fontSize: 20 }}
            >
              Emergent Notification
            </CTab>
            <CTab
              aria-controls="notification-criteria"
              itemKey={2}
              style={{ fontWeight: 500, fontSize: 20 }}
            >
              Notification Criteria
            </CTab>
          </CTabList>
          <CTabContent>
            <CTabPanel className="p-3" aria-labelledby="emergent-notification" itemKey={1}>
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
                        <CFormCheck defaultChecked />
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CTabPanel>
            <CTabPanel className="p-3" aria-labelledby="notification-criteria" itemKey={2}>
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
                         
                            <CFormCheck defaultChecked />
                          </CTableDataCell>
                        </CTableRow>
                      )
                    })
                  })}
                </CTableBody>
              </CTable>
            </CTabPanel>
          </CTabContent>
        </CTabs>
      </CModalBody>
    </CModal>
  )
}

export default NotificationCriteria
