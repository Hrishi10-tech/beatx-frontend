import { cilSearch, cilFilter } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import {
  CCard,
  CCardBody,
  CButton,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CModal,
  CModalHeader,
  CModalBody,
  CBadge,
} from '@coreui/react-pro'
import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import useToast from 'src/utils/toast.js'

import patientColumns from './_tableColumns'
import PatientFilterModal from '../../../components/models/technician/TechnicianPatientFilter'
import {
  downloadEcgData,
  getECGList,
  getMCTPatients,
  uploadReport,
} from '../../../service/technician'
import { useSelectedFile } from '../../../utils/graphContext'
import Loader from '../../../utils/pageLoader'
import useIsDesktop from '../../../utils/useIsDesktop'
import { calculateAge } from '../../../utils/Utility'
import CustomTable from '../../smart-table/CustomTable'
import EcgFileDownloadModal from './EcgFileDownloadModal'

const Dashboard = () => {
  const [PatientFiltermodalVisible, setPatientFilterModalVisible] = useState(false)
  const [downloadFileModalVisible, setDownloadFileModalVisible] = useState(false)
  const [selectedPatientItem, setSelectedPatientItem] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [refresh, setRefresh] = useState(Date.now())
  const [monitoringStatus, setMonitoringStatus] = useState('completed')
  const [pageView] = useState('MCT')
  const { showToast, renderToasts } = useToast()
  const [filtersApplied, setFiltersApplied] = useState(false)

  const [filters, setFilters] = useState({ monitoringStatus: 'completed' })
  const [tempFilters, setTempFilters] = useState({})
  const [loading, setLoading] = useState(false)
  const { setSelectedFile, setDenoiseEnabled, setDenoiseEnabledFlag } = useSelectedFile()
  const isDesktop = useIsDesktop()

  const debounceSearch = useCallback(
    (() => {
      let timer
      return (value) => {
        clearTimeout(timer)
        timer = setTimeout(() => {
          setFilters((prevFilters) => ({
            ...prevFilters,
            searchName: value.trim(),
          }))
          setRefresh(Date.now())
        }, 300)
      }
    })(),
    [],
  )

  const handleSearch = (e) => {
    const value = e.target.value
    setSearchQuery(value)
    debounceSearch(value)
  }

  const handleMonitoringStatus = (status) => {
    setMonitoringStatus(status)
    setFilters((prevFilters) => ({
      ...prevFilters,
      monitoringStatus: status,
    }))
    setRefresh(Date.now())
  }

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters)
  }

  const applyFilters = () => {
    setFilters(tempFilters)
    setPatientFilterModalVisible(false)
  }

  useEffect(() => {
    const filteredKeys = [
      'deviceType',
      'practice',
      'createdDateRange',
      'reportStatus',
      'searchName',
    ]
    const hasFiltersApplied = filteredKeys.some((key) => filters[key])
    setFiltersApplied(hasFiltersApplied)
  }, [filters])

  const navigate = useNavigate()
  const [patientData, setPatientData] = useState(null)
  const [confirmationModalVisible, setConfirmationModalVisible] = useState(false)
  const [selectedFile, setSelectedfile] = useState(null)
  const [updateReportStatus, setUpdateReportStatus] = useState(null)

  const processPatientData = async (item) => {
    const patientAge = await calculateAge(item.age)
    const technicianId = sessionStorage.getItem('id')
    const patientDatas = {
      patientId: item.id,
      patientName: item.fullname,
      patientAge: patientAge,
      technicianId: technicianId,
      physicianId: item.physicianId,
      physicianName: item.physicianName,
      practiceLocation: item.practiceLocation,
      studyType: item.studyType,
      studyId: item.studyId,
      reportStatus: item.reportStatus,
      startDate: item.startDate ? item.startDate.split('T')[0] : null,
      endDate: item.endDate ? item.endDate.split('T')[0] : null,
      mdnStartDate: item.startDate,
      mdnEndDate: item.endDate,
    }
    return patientDatas
  }

  const fetchECGList = async (item) => {
    setLoading(true)
    const patientDatas = await processPatientData(item)
    sessionStorage.removeItem('currentPage')
    sessionStorage.removeItem('EcgList')
    sessionStorage.removeItem('allEcgList')
    sessionStorage.removeItem('patientData')
    sessionStorage.removeItem('selectedDate')
    sessionStorage.removeItem('isFilterApplied')
    sessionStorage.removeItem('timestampFormat')
    setSelectedFile(null)
    setDenoiseEnabled(false)
    setDenoiseEnabledFlag(false)

    let allEcgData = []
    const response = await getECGList({
      studyId: patientDatas.studyId,
      patientId: patientDatas.patientId,
      physicianId: patientDatas.physicianId,
      filter: patientDatas.startDate,
      studyType: patientDatas.studyType,
    })
    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      allEcgData = response.data
    }
    setLoading(false)
    if (allEcgData.length > 0) {
      navigate('/technician/mct/view', {
        state: {
          EntireEcgData: allEcgData,
          AllpatientData: patientDatas,
        },
      })
    } else {
      showToast('No data found for the selected study.', 'danger')
    }
  }

  const handleUpdateReportStatus = useCallback((updateFn) => {
    setUpdateReportStatus(() => updateFn)
  }, [])

  const uploadFileToS3 = async (file, presignedUrl) => {
    try {
      const response = await fetch(presignedUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      })
      setSelectedfile('')
      if (response.ok) {
        console.log('File successfully uploaded to S3!')
        if (updateReportStatus && patientData) {
          updateReportStatus(patientData.studyId, true)
        }
        showToast('Report uploaded successfully', 'success')
      } else {
        console.error('Failed to upload file to S3:', response.statusText)
      }
    } catch (error) {
      console.error('Error uploading file to S3:', error)
    }
  }

  const createFileUpload = async () => {
    if (selectedFile && patientData) {
      const file = selectedFile
      setSelectedfile('')
      try {
        const reportData = {
          patientId: patientData.patientId,
          physicianId: patientData.physicianId,
          studyId: patientData.studyId,
          reportType: 'Final',
        }

        const preSignedResponse = await uploadReport({ reportData })
        const preSignedUrl = preSignedResponse.data.url

        if (!preSignedUrl) {
          showToast('Patient study not found', 'danger')
          return
        }
        await uploadFileToS3(file, preSignedUrl)
      } catch (error) {
        console.error('Error while uploading report:', error)
        if (error.response && error.response.data && error.response.data.message) {
          showToast(error.response.data.message, 'danger')
        } else {
          showToast('An unexpected error occurred while uploading the report', 'danger')
        }
      }
    } else {
      showToast('Please select a file and ensure patient data is loaded.', 'danger')
    }
    setConfirmationModalVisible(false)
  }

  const handleFileUpload = async (item) => {
    if (item.reportCount > 0) {
      showToast('Report already uploaded', 'danger')
      return
    }
    const patientDatas = await processPatientData(item)
    setPatientData(patientDatas)
    document.getElementById('file-upload').click()
  }

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (file) {
      setSelectedfile(file)
      setConfirmationModalVisible(true)
    }
  }

  const confirmFileUpload = async () => {
    if (selectedFile) {
      await createFileUpload(selectedFile)
    }
    setConfirmationModalVisible(false)
  }

  const cancelFileUpload = () => {
    setSelectedfile('')
    setConfirmationModalVisible(false)
  }

  const viewEcgData = async (item) => {
    try {
      const patientDatas = await processPatientData(item)
      setPatientData(patientDatas)
      const reportData = {
        patientId: patientDatas.patientId,
        studyId: patientDatas.studyId,
      }

      const preSignedResponse = await downloadEcgData({ reportData })
      const preSignedUrl = preSignedResponse.data.url

      if (!preSignedUrl) {
        showToast('Patient study not found for downloading report.', 'danger')
        return
      }

      const link = document.createElement('a')
      link.href = preSignedUrl
      link.download = '' // or 'ecg-file.txt'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      showToast('ECG file downloaded successfully', 'success')
    } catch (error) {
      console.error('Error while downloading report:', error)
      if (error.response?.data?.message) {
        showToast(error.response.data.message, 'danger')
      } else {
        showToast('An unexpected error occurred while downloading the report', 'danger')
      }
    }
  }

  const handleDownloadFile = (item) => {
    setSelectedPatientItem(item)
    setDownloadFileModalVisible(true)
  }

  const scopedColumns = {
    studyId: (item) => <td className="sticky-column">{item.studyId}</td>,
    fullname: (item) => (
      <td className="sticky-column">
        <strong>{item.fullname}</strong>
      </td>
    ),
    physicianName: (item) => <td className="sticky-column">{item.physicianName}</td>,
    practiceName: (item) => <td className="sticky-column">{item.practiceName}</td>,
    physicianAssistant: (item) => <td>{item.physicianAssistant?.trim() || '--'}</td>,

    monitoringStatus: (item) => (
      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
        <CBadge
          shape="rounded-pill"
          style={{
            fontSize: '.80em',
            padding: '6px 12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: item.monitoringStatus === 'completed' ? '#ECFDF3' : '#F2F4F7',
            color: item.monitoringStatus === 'completed' ? '#037847' : '#364254',
            border: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: item.monitoringStatus === 'completed' ? '#14BA6D' : '#6C778B',
            }}
          ></span>
          {item.monitoringStatus === 'completed' ? 'Completed' : 'On-going'}
        </CBadge>
      </td>
    ),

    reportStatus: (item) => (
      <td className="report-status-cell">
        <CBadge
          shape="rounded-pill"
          className={`report-badge ${item.reportStatus ? 'done' : 'pending'}`}
        >
          <span className={`status-dot ${item.reportStatus ? 'done' : 'pending'}`}></span>
          {item.reportStatus ? 'Done' : 'Pending'}
        </CBadge>
      </td>
    ),
    startDate: (item) => (
      <td>
        {new Intl.DateTimeFormat('en-US', {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata',
        }).format(new Date(item.startDate))}
      </td>
    ),
    endDate: (item) => (
      <td>
        {new Intl.DateTimeFormat('en-US', {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata',
        }).format(new Date(item.endDate))}
      </td>
    ),
    ecgData: (item) => (
      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
        <button className="Btn" onClick={() => handleDownloadFile(item)} style={{ margin: '0 auto' }}>
          <svg
            className="svgIcon"
            viewBox="0 0 384 512"
            height="1em"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M169.4 470.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 370.8 224 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 306.7L54.6 265.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"></path>
          </svg>
          <span className="icon2"></span>
        </button>
      </td>
    ),
    action: (item) => (
      <td style={{ textAlign: 'center', verticalAlign: 'middle', padding: '0.5rem' }}>
        {item.studyType === 'MCT' && (
          <CButton
            color="primary"
            variant="ghost"
            size="sm"
            style={{ color: '#407BFF' }}
            className="p-1.5 text-decoration-underline hover-button"
            onClick={() => fetchECGList(item)}
          >
            View
          </CButton>
        )}
      </td>
    ),
    reportUpload: (item) => (
      <td>
        <div className="tooltip-container">
          <CBadge
            shape="rounded-pill"
            // className="styled-badge"
            className="button2"
            onClick={() => handleFileUpload(item)}
          >
            {'Upload report'}
          </CBadge>
          <span className="tooltip-text">{`Report count: ${item.reportCount}`}</span>
        </div>

        <input
          type="file"
          id="file-upload"
          style={{ display: 'none' }}
          accept=".pdf"
          onChange={(event) => handleFileSelect(event, item)}
        />
      </td>
    ),
  }

  return (
    <>
      {loading && <Loader />}
      {!loading && (
        <>
          {renderToasts}
          <CCard className="rounded-content-card">
            <CCardBody className="animated-content d-flex flex-column">
            <div className="mb-4">
              <div
                className={`d-flex ${isDesktop ? 'justify-content-between align-items-center gap-2' : 'flex-column gap-1'}`}
              >
                {/* Row 1: MCT + Search */}
                <div
                  className={`d-flex ${isDesktop ? 'justify-content-between align-items-center w-100' : 'justify-content-between align-items-center gap-2 flex-wrap w-100'}`}
                >
                  <h4 className={`${!isDesktop ? 'mb-0' : ''}`}>MCT</h4>
                  <div className={`${isDesktop ? '' : 'flex-grow-1'}`} style={isDesktop ? { maxWidth: '250px' } : {}}>
                    <CInputGroup>
                      <CInputGroupText>
                        <CIcon icon={cilSearch} />
                      </CInputGroupText>
                      <CFormInput
                        placeholder="Patient Name"
                        value={searchQuery}
                        onChange={handleSearch}
                      />
                    </CInputGroup>
                  </div>
                </div>

                {/* Row 2: Toggle + Filter */}
                <div className={`d-flex ${isDesktop ? 'gap-2 align-items-center' : 'justify-content-between align-items-center gap-2 w-100'}`}>
                  <div className={`${isDesktop ? '' : 'flex-grow-1'} ${!isDesktop ? 'me-2' : ''}`}>
                    <div className={`toggle-container d-flex ${isDesktop ? '' : 'w-100'}`}>
                      <div
                        className={`option ${isDesktop ? '' : 'flex-fill text-center'} ${monitoringStatus === 'completed' ? 'selected' : 'unselected'}`}
                        onClick={() => handleMonitoringStatus('completed')}
                      >
                        Completed
                      </div>
                      <div
                        className={`option ${isDesktop ? '' : 'flex-fill text-center'} ${monitoringStatus === 'ongoing' ? 'selected' : 'unselected'}`}
                        onClick={() => handleMonitoringStatus('ongoing')}
                      >
                        On-Going
                      </div>
                    </div>
                  </div>

                  <CButton
                    color="light"
                    className={`d-flex align-items-center gap-1 position-relative ${!isDesktop ? 'flex-shrink-0' : ''}`}
                    onClick={() => setPatientFilterModalVisible(true)}
                  >
                    <CIcon icon={cilFilter} /> Filters
                    {filtersApplied && (
                      <span className="position-absolute top-0 end-0 filter-dot" />
                    )}
                  </CButton>
                  {isDesktop && renderToasts}
                </div>
              </div>
            </div>

              {/* Table */}
              <CustomTable
                apiFunction={getMCTPatients}
                columns={patientColumns}
                refresh={refresh}
                apiQueryParams={filters}
                scopedColumns={scopedColumns}
                onUpdateReportStatus={handleUpdateReportStatus}
                // stickyColumns={[0, 1, 2, 3]}
                {...(isDesktop ? { stickyColumns: [0, 1, 2, 3] } : {})}
              />

              {/* Confirmation Modal */}
              <CModal
                visible={confirmationModalVisible}
                onClose={cancelFileUpload}
                alignment="center"
              >
                <CModalHeader style={{ fontSize: '20px' }}>Confirm Upload</CModalHeader>
                <CModalBody className="d-flex justify-content-center">
                  Are you sure you want to upload this report?
                </CModalBody>
                <div
                  className="d-flex justify-content-center"
                  style={{ gap: '16px', padding: 8, marginBottom: '10px' }}
                >
                  <CButton
                    style={{ padding: '4px 8px' }}
                    color="secondary"
                    onClick={cancelFileUpload}
                  >
                    Cancel
                  </CButton>
                  <CButton
                    style={{ padding: '4px 8px' }}
                    color="primary"
                    onClick={confirmFileUpload}
                  >
                    Yes, Upload
                  </CButton>
                </div>
              </CModal>

              {/* Filter Modal */}
              <PatientFilterModal
                isVisible={PatientFiltermodalVisible}
                onClose={() => setPatientFilterModalVisible(false)}
                filters={tempFilters}
                onFilterChange={handleFilterChange}
                onSave={() => applyFilters(tempFilters)}
                pageView={pageView}
              />

              <EcgFileDownloadModal
                isVisible={downloadFileModalVisible}
                onClose={() => {
                  setDownloadFileModalVisible(false)
                  setSelectedPatientItem(null) // Clear selected item when closing
                }}
                patientItem={selectedPatientItem}
              />
            </CCardBody>
          </CCard>
        </>
      )}
    </>
  )
}

export default Dashboard
