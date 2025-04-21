import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardSubtitle,
  CCardTitle,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react-pro'
import { getStyle } from '@coreui/utils'
import CIcon from '@coreui/icons-react'
import Chart from 'react-apexcharts'
import { cilLayers, cilCalendar } from '@coreui/icons'

import {
  getAllUsersCount,
  getDeviceCount,
  getMonitoringCCount,
  getPracticeCount,
  getStudyCount,
} from '../../service/admin'
import DateRangePicker from '../../components/DateRangePicker'
import Loader from '../../utils/pageLoader'

const Dashboard = () => {
  const [totalUserCount, setTotalUserCount] = useState()
  const [totalDeviceCount, setDeviceCount] = useState()
  const [deviceCounts, setDeviceCounts] = useState({})
  const [studyCounts, setStudyCounts] = useState({})
  const [isDateFiltered, setIsDateFiltered] = useState(false)
  const [filtering, setFiltering] = useState(false)
  const [createdDateRange, setCreatedDateRange] = useState([null, null])
  const [loading, setLoading] = useState(false)

  const { t } = useTranslation()
  const chartBartRef = useRef(null)
  const chartLineRef = useRef(null)

  const [usersstate, setUsersState] = useState({
    series: [],
    options: {
      chart: {
        height: 390,
        type: 'radialBar',
        animations: {
          enabled: true,
          easing: 'easeinout',
          speed: 800,
          animateGradually: {
            enabled: true,
            delay: 150,
          },
          dynamicAnimation: {
            enabled: true,
            speed: 350,
          },
        },
      },
      plotOptions: {
        radialBar: {
          offsetY: 0,
          startAngle: 0,
          endAngle: 270,
          hollow: {
            margin: 5,
            size: '30%',
            background: 'transparent',
            image: undefined,
          },
          dataLabels: {
            name: {
              show: false,
            },
            value: {
              show: false,
            },
          },
          barLabels: {
            enabled: true,
            useSeriesColors: true,
            offsetX: -8,
            fontSize: '16px',
            formatter: function (seriesName, opts) {
              return seriesName + ':  ' + opts.w.globals.series[opts.seriesIndex]
            },
          },
        },
      },
      colors: ['#FFB3BA', '#8EC6FF', '#A7E9AF', '#C6A3E8', '#FFD97D'],
      labels: [],
      legend: {
        fontSize: '14px',
        fontWeight: 500,
        markers: {
          width: 14,
          height: 14,
          radius: 12,
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              show: false,
            },
          },
        },
      ],
    },
  })

  const [chartData, setChartData] = useState({
    series: [],
    options: {
      chart: {
        height: 390,
        type: 'radialBar',
      },
      plotOptions: {
        radialBar: {
          offsetY: 0,
          startAngle: 0,
          endAngle: 270,
          hollow: {
            margin: 5,
            size: '30%',
            background: 'transparent',
            image: undefined,
          },
          dataLabels: {
            name: {
              show: false,
            },
            value: {
              show: false,
            },
          },
          barLabels: {
            enabled: true,
            useSeriesColors: true,
            offsetX: -8,
            fontSize: '16px',
            formatter: function (seriesName, opts) {
              return seriesName + ':  ' + opts.w.globals.series[opts.seriesIndex]
            },
          },
        },
      },
      colors: ['#1ab7ea', '#0084ff'], // Keeping two colors for Practice & Monitor
      labels: ['Practice', 'Monitor'],
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              show: false,
            },
          },
        },
      ],
    },
  })

  const getAllUsers = async () => {
    try {
      const response = await getAllUsersCount()
      const filteredUsers = response.filter((user) => user.name !== 'super_admin')
      const totalUserCount = filteredUsers.reduce(
        (acc, user) => acc + parseInt(user.userCount, 10),
        0,
      )
      setTotalUserCount(totalUserCount)

      const formattedLabels = filteredUsers.map(
        (user) =>
          user.name
            .split('_') // Split words at underscores
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1)) // Capitalize first letter
            .join(' '), // Join back into a string
      )
      const seriesData = filteredUsers.map((user) => parseInt(user.userCount, 10))
      setUsersState((prevState) => ({
        ...prevState,
        series: seriesData,
        options: {
          ...prevState.options,
          labels: formattedLabels, // Use formatted labels
        },
      }))
    } catch (error) {
      console.error('Error fetching user data:', error)
    }
  }

  const getDevice = async () => {
    try {
      const response = await getDeviceCount()
      setDeviceCount(response.total)
      const counts = {}

      response.devices.forEach((device) => {
        const type = device.deviceType.replace(/\s/g, '')

        if (!counts[type]) {
          counts[type] = {
            assigned: 0,
            unassigned: 0,
            assignedActive: 0,
            active: 0,
            inactive: 0,
            completed: 0,
            terminated: 0,
            total: 0,
          }
        }
        counts[type].total++
        // Count Un-Assigned devices
        if (
          device.status === 'Un-Assigned - In-active' ||
          device.status === 'Un-Assigned - Active'
        ) {
          counts[type].unassigned++
        } else if (device.status === 'Assigned') {
          counts[type].assigned++
        } else if (device.status === 'Assigned - Active') {
          counts[type].assignedActive++
        }
        // Count Active/In-Active based on studyStatus
        if (device.studyStatus === 'inactive') {
          counts[type].inactive++
        } else if (device.studyStatus === 'active') {
          counts[type].active++
        } else if (device.studyStatus === 'completed') {
          counts[type].completed++
        } else if (device.studyStatus === 'terminated') {
          counts[type].terminated++
        }
      })
      setDeviceCounts(counts)
    } catch (error) {
      console.log('error', error)
    }
  }

  const getPracticeMonitor = async () => {
    try {
      const practiceRes = await getPracticeCount()
      const monitorRes = await getMonitoringCCount()

      // Update Chart Data
      setChartData((prevState) => ({
        ...prevState,
        series: [practiceRes, monitorRes], // Set values dynamically
        options: {
          ...prevState.options,
          labels: ['Practice', 'Monitor'], // Ensure correct labels
        },
      }))
    } catch (error) {
      console.error('Error fetching practice/monitor data:', error)
    }
  }

  const getStudy = async () => {
    try {
      // if (createdDateRange[0] === null && createdDateRange[1] === null) {
      //   const createdDateRange = [null, null]
      // }
      const response = await getStudyCount(createdDateRange)
      if (response.data) {
        setStudyCounts(response.data)
      }
    } catch (error) {
      console.error('Error fetching study count:', error)
    }
  }

  const filterRef = useRef(null);

  const handleClickOutside = (event) => {
    if (filterRef.current && !filterRef.current.contains(event.target)) {
      setIsDateFiltered(false);
    }
  };

  useEffect(() => {
    if (isDateFiltered) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDateFiltered]);

  const handleDateFilter = () => {
    if (createdDateRange[0] && createdDateRange[1]) {
      setFiltering(false)
      setCreatedDateRange([null, null])
      // getStudy()
    } else {
      setIsDateFiltered(!isDateFiltered)
    }
  }

  useEffect(() => {
    if (createdDateRange[0] && createdDateRange[1]) {
      setIsDateFiltered(false)
      setFiltering(true)
      getStudy()
    }
    if (createdDateRange[0] === null && createdDateRange[1] === null) {
      getStudy()
    }
  }, [createdDateRange])

  useEffect(() => {
    setLoading(true)
    const timeout = setTimeout(() => {
      getAllUsers()
      getDevice()
      getPracticeMonitor()
      getStudy()
      setLoading(false)
    }, 2000)
    return () => clearTimeout(timeout)
  }, [])

  useEffect(() => {
    document.documentElement.addEventListener('ColorSchemeChange', () => {
      if (chartBartRef.current) {
        setTimeout(() => {
          chartBartRef.current.options.scales.x.grid.color = getStyle(
            '--cui-border-color-translucent',
          )
          chartBartRef.current.options.scales.x.ticks.color = getStyle('--cui-body-color')
          chartBartRef.current.options.scales.y.grid.color = getStyle(
            '--cui-border-color-translucent',
          )
          chartBartRef.current.options.scales.y.ticks.color = getStyle('--cui-body-color')
          chartBartRef.current.update()
        })
      }

      if (chartLineRef.current) {
        setTimeout(() => {
          chartLineRef.current.data.datasets[0].pointBackgroundColor = getStyle('--cui-primary')
          chartLineRef.current.update()
        })
      }
    })
  }, [chartBartRef, chartLineRef])

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div>
          <CRow>
            <CCol xl={12}>
              <CRow>
                <CCol sm={4}>
                  <CCard
                    className="mb-4 animate__animated animate__slideInDown "
                    style={{ borderRadius: '10px' }}
                  >
                    <CCardBody
                      style={{
                        background: 'linear-gradient(to bottom, #0D6EFD, #69B3FF)',
                        borderRadius: '10px',
                        color: 'white',
                        padding: '16px',
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <CCardTitle as="h6" className="text-body-secondary text-truncate">
                          <span style={{ color: 'white' }}>iBeat Lite</span>
                        </CCardTitle>
                        <div className="bg-white bg-opacity-25 text-primary rounded p-2">
                          <CIcon icon={cilLayers} size="xl" />
                        </div>
                      </div>
                      <div className="fs-4 fw-semibold pb-2">
                        {deviceCounts?.iBeatLite?.total || 0}
                      </div>
                    </CCardBody>
                  </CCard>
                </CCol>

                <CCol sm={4}>
                  <CCard
                    className="mb-4 animate__animated animate__slideInDown "
                    style={{ borderRadius: '10px' }}
                  >
                    <CCardBody
                      style={{
                        background: 'linear-gradient(to bottom, #0D6EFD, #69B3FF)',
                        borderRadius: '10px',
                        color: 'white',
                        padding: '16px',
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <CCardTitle as="h6" className="text-body-secondary text-truncate">
                          <span style={{ color: 'white' }}>iBeat Pro</span>
                        </CCardTitle>
                        <div className="bg-white bg-opacity-25 text-primary rounded p-2">
                          <CIcon icon={cilLayers} size="xl" />
                        </div>
                      </div>
                      <div className="fs-4 fw-semibold pb-2">
                        {deviceCounts?.iBeatPro?.total || 0}
                      </div>
                    </CCardBody>
                  </CCard>
                </CCol>

                <CCol sm={4}>
                  <CCard
                    className="mb-4 animate__animated animate__slideInDown "
                    style={{ borderRadius: '10px' }}
                  >
                    <CCardBody
                      style={{
                        background: 'linear-gradient(to bottom, #0D6EFD, #69B3FF)',
                        borderRadius: '10px',
                        color: 'white',
                        padding: '16px',
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <CCardTitle as="h6" className="text-body-secondary text-truncate">
                          <span style={{ color: 'white' }}>iBeat Ultra</span>
                        </CCardTitle>
                        <div className="bg-white bg-opacity-25 text-primary rounded p-2">
                          <CIcon icon={cilLayers} size="xl" />
                        </div>
                      </div>
                      <div className="fs-4 fw-semibold pb-2">
                        {deviceCounts?.iBeatUltra?.total || 0}
                      </div>
                    </CCardBody>
                  </CCard>
                </CCol>
              </CRow>
            </CCol>
          </CRow>
          {/* pie charts */}
          <CRow>
            <CCol xl={6}>
              <CCard className="mb-4  animate__animated animate__slideInLeft">
                <CCardBody className="p-4 d-flex justify-content-between">
                  <CRow>
                    <CCol>
                      <CCardTitle className="fs-4 fw-semibold">{t('Users')}</CCardTitle>
                      <CCardSubtitle className="text-body-secondary mb-4">
                        Total Users: {totalUserCount}
                      </CCardSubtitle>
                    </CCol>
                    <CCol>
                      <Chart
                        key={usersstate.series.join(',')}
                        options={usersstate.options}
                        series={usersstate.series}
                        type="pie"
                        width={600}
                        height={400}
                      />
                    </CCol>
                  </CRow>
                </CCardBody>
              </CCard>
            </CCol>
            <CCol xl={6}>
              <CCard className="mb-4 animate__animated animate__slideInRight">
                <CCardBody className="p-4 d-flex justify-content-between">
                  <CRow>
                    <CCol>
                      <CCardTitle className="fs-4 fw-semibold">
                        {t('Practice and Monitoring Center')}
                      </CCardTitle>
                    </CCol>
                    {/* <CCol className="d-flex align-items-center justify-content-center">
                      <Chart key={chartData.series.join(',')} options={chartData.options} series={chartData.series} type="radialBar" width={500} height={440} />
                      <div
                        style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", fontSize: "18px", fontWeight: "bold", color: "#1876FD", }}
                      >
                        iBeat
                      </div>
                    </CCol> */}
                    <CCol className="d-flex align-items-center justify-content-center position-relative">
                      <Chart
                        key={chartData.series.join(',')}
                        options={chartData.options}
                        series={chartData.series}
                        type="radialBar"
                        width={500}
                        height={440}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          textAlign: 'center',
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: '#1876FD',
                        }}
                      >
                        iBeat
                        <div className="loading" style={{ marginTop: '8px' }}>
                          <svg width="64px" height="48px">
                            <polyline
                              points="0.157 23.954, 14 23.954, 21.843 48, 43 0, 50 24, 64 24"
                              id="back"
                            ></polyline>
                            <polyline
                              points="0.157 23.954, 14 23.954, 21.843 48, 43 0, 50 24, 64 24"
                              id="front"
                            ></polyline>
                          </svg>
                        </div>
                      </div>
                    </CCol>
                  </CRow>
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>
          {/* study details */}
          <CRow>
            <CCol xs>
              <CCard className="mb-4">
                <CCardBody className="p-4">
                  <CRow>
                    <CCol>
                      <CCardTitle className="fs-4 fw-semibold">Study Details</CCardTitle>
                      <CCardSubtitle className="fw-normal text-body-secondary border-bottom mb-3 pb-4">
                        Mct & Holter
                      </CCardSubtitle>
                    </CCol>
                    <CCol xs="auto" className="ms-auto border-bottom mb-3 pb-0">
<<<<<<< HEAD
                      <div className="d-flex justify-content-end position-relative">
                        <CButton
                          className="btn btn-light d-flex align-items-center gap-1"
                          style={{ maxHeight: '38px', backgroundColor: '#F5F6F8', color: '#000' }}
                          color="secondary"
=======
                      <div className="d-flex justify-content-end position-relative" ref={filterRef}>
                        <CButton 
                          className='btn btn-light d-flex align-items-center gap-1'
                          style={{ maxHeight: "38px", backgroundColor: '#F5F6F8', color: '#000' }} 
                          color="secondary" 
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
                          onClick={() => handleDateFilter()}
                        >
                          {filtering && (
                            <span className="position-absolute top-0 end-0 filter-dot" />
                          )}
                          <CIcon icon={cilCalendar} className="me-2" />
                          {'Filter Date'}
                        </CButton>
                        <div
                          // className={`me-2 ${isDateFiltered ? "position-absolute" : ""}`}
                          style={{
                            position: 'absolute',
                            zIndex: 10,
                            minWidth: '240px',
                            maxWidth: '240px',
                            top: '100%',
                            right: 0,
                          }}
                        >
                          {isDateFiltered && (
                            <DateRangePicker
                              className="me-2"
                              dateRange={createdDateRange}
                              setDateRange={setCreatedDateRange}
                            />
                          )}
                        </div>
                      </div>
                    </CCol>
                  </CRow>
                  <CRow>
                    <CCol xs={12} md={6} xl={6}>
                      <CRow>
                        <CCol xs={6}>
                          <div className="border-start border-start-4 border-start-info py-1 px-3 mb-3">
                            <CCardSubtitle className="text-body-secondary text-truncate small">
                              {t('MCT Studies')}
                            </CCardSubtitle>
                            <div className="fs-5 fw-semibold">
                              {studyCounts?.mctstudycount || '0'}
                            </div>
                          </div>
                        </CCol>
                        <CCol xs={6}>
                          <div className="border-start border-start-4 border-start-danger py-1 px-3 mb-3">
                            <CCardSubtitle className="text-body-secondary text-truncate small">
                              {t('Holter Studies')}
                            </CCardSubtitle>
                            <div className="fs-5 fw-semibold">
                              {studyCounts?.holterstudycount || '0'}
                            </div>
                          </div>
                        </CCol>
                      </CRow>
                      <div className="border-top mb-4" />
                    </CCol>
                    <CCol xs={12} md={6} xl={6}>
                      <CRow>
                        <CCol xs={6}>
                          <div className="border-start border-start-4 border-start-warning py-1 px-3 mb-3">
                            <CCardSubtitle className="text-body-secondary text-truncate small">
                              {t('MCT Patients')}
                            </CCardSubtitle>
                            <div className="fs-5 fw-semibold">
                              {studyCounts?.mctpatientcount || '0'}
                            </div>
                          </div>
                        </CCol>
                        <CCol xs={6}>
                          <div className="border-start border-start-4 border-start-success py-1 px-3 mb-3">
                            <CCardSubtitle className="text-body-secondary text-truncate small">
                              {t('Holter Patients')}
                            </CCardSubtitle>
                            <div className="fs-5 fw-semibold">
                              {studyCounts?.holterpatientcount || '0'}
                            </div>
                          </div>
                        </CCol>
                      </CRow>
                      <div className="border-top mb-4" />
                    </CCol>
                  </CRow>
                  <br />
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>
          {/* device details                 */}
          <CRow>
            <CCol xl={12}>
              <CCard className="mb-4">
                <CCardBody className="p-4">
                  <CRow>
                    <CCol>
                      <CCardTitle className="fs-4 fw-semibold">Device Details</CCardTitle>
                      <CCardSubtitle className="text-body-secondary mb-4">
                        Total Devices: {totalDeviceCount}
                      </CCardSubtitle>
                    </CCol>
                  </CRow>
                  <CTable align="middle" className="mb-0" hover responsive>
                    <CTableHead className="fw-semibold text-body-secondary">
                      <CTableRow>
                        <CTableHeaderCell className="text-center">#</CTableHeaderCell>
                        <CTableHeaderCell>Device Name</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Assigned</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Unassigned</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Assigned-Active</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Active</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Inactive</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Completed</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Terminated</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {Object.keys(deviceCounts).length > 0 ? (
                        Object.entries(deviceCounts).map(([deviceName, counts], index) => (
                          <CTableRow key={index}>
                            <CTableDataCell className="text-center fw-semibold">
                              {index + 1}
                            </CTableDataCell>
                            <CTableDataCell className="fw-semibold">{deviceName}</CTableDataCell>
                            <CTableDataCell className="text-center">
                              <CBadge style={{ backgroundColor: '#A3D9A5', color: 'black' }}>
                                {counts.assigned}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <CBadge style={{ backgroundColor: '#E07C7C', color: 'black' }}>
                                {counts.unassigned}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <CBadge style={{ backgroundColor: '#F0C674', color: 'black' }}>
                                {counts.assignedActive}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <CBadge style={{ backgroundColor: '#8EC0D8', color: 'black' }}>
                                {counts.active}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <CBadge style={{ backgroundColor: '#E07C7C', color: 'black' }}>
                                {counts.inactive}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <CBadge style={{ backgroundColor: '#A3D9A5', color: 'black' }}>
                                {counts.completed}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <CBadge style={{ backgroundColor: '#E07C7C', color: 'black' }}>
                                {counts.terminated}
                              </CBadge>
                            </CTableDataCell>
                            {/* <CTableDataCell className="text-center fw-semibold">
                              {counts.total}
                            </CTableDataCell> */}
                          </CTableRow>
                        ))
                      ) : (
                        <CTableRow>
                          <CTableDataCell colSpan={7} className="text-center fw-normal">
                            No item found
                          </CTableDataCell>
                        </CTableRow>
                      )}
                    </CTableBody>
                  </CTable>
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>
        </div>
      )}
    </>
  )
}

export default Dashboard
