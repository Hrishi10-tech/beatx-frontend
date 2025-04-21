import React, { useCallback, useEffect, useState } from 'react'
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
  CTooltip,
} from '@coreui/react-pro'

import patientColumns from './_tableColumns'
import { cilSearch, cilFilter } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import {
  downloadEcgData,
  getECGList,
  getHolterPatients,
  uploadReport,
} from '../../../service/technician'
import PatientFilterModal from '../../../components/models/technician/TechnicianPatientFilter'
import useToast from 'src/utils/toast.js'
import CustomTable from '../../smart-table/CustomTable'
import { useNavigate } from 'react-router-dom'
import { calculateAge } from '../../../utils/Utility'
import Loader from '../../../utils/pageLoader'
import useIsDesktop from '../../../utils/useIsDesktop'

const Dashboard = () => {
  const [PatientFiltermodalVisible, setPatientFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
<<<<<<< HEAD
  const [refresh, setRefresh] = useState(Date.now())
  const [pageView] = useState('HOLTER')
  const [filtersApplied, setFiltersApplied] = useState(false)
  const { showToast, renderToasts } = useToast()
=======
  const [refresh, setRefresh] = useState(Date.now());
  const [pageView, setPageView] = useState('HOLTER')
  const [filtersApplied, setFiltersApplied] = useState(false);
  const { showToast, renderToasts } = useToast();
  const [loading, setLoading] = useState(false);
  const isDesktop = useIsDesktop()
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084

  const [filters, setFilters] = useState({})
  const [tempFilters, setTempFilters] = useState({})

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
      'monitoringStatus',
      'createdDateRange',
      'reportStatus',
      'searchName',
    ]
    const hasFiltersApplied = filteredKeys.some((key) => filters[key])
    setFiltersApplied(hasFiltersApplied)
  }, [filters])

  const navigate = useNavigate()
  const [patientData, setPatientData] = useState(null)
  const [reportFile, setReportFile] = useState(null)
  const [confirmationModalVisible, setConfirmationModalVisible] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [updateReportStatus, setUpdateReportStatus] = useState(null)

  const processPatientData = async (item) => {
    const patientAge = await calculateAge(item.age)
    const technicianId = localStorage.getItem('id')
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
    }
    return patientDatas
  }

  const fetchECGList = async (item) => {
    const patientDatas = await processPatientData(item)
    const response = await getECGList({
      studyId: patientDatas.studyId,
      patientId: patientDatas.patientId,
      physicianId: patientDatas.physicianId,
      filter: patientDatas.startDate,
      studyType: patientDatas.studyType,
    })

    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      navigate('/technician/mct/view', {
        state: {
          EcgList: response.data,
          patientData: patientDatas,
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
    if (reportFile && patientData) {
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
        await uploadFileToS3(reportFile, preSignedUrl)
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

  useEffect(() => {
    if (reportFile && patientData) {
      createFileUpload()
    }
  }, [reportFile, patientData])

  const handleFileUpload = async (item) => {
    const patientDatas = await processPatientData(item)
    setPatientData(patientDatas)
    document.getElementById('file-upload').click()
  }

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (file) {
      setSelectedFile(file)
      setConfirmationModalVisible(true)
    }
  }

  const confirmFileUpload = () => {
    setReportFile(selectedFile)
    setSelectedFile(null)
  }

  const cancelFileUpload = () => {
    setSelectedFile(null)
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
      window.open(preSignedUrl, '_blank')

      if (!preSignedUrl) {
        showToast("Patient study not found for downloading report.", 'danger')
        return
      } else {
        showToast('Ecg file downloaded successfully','success');
      }
    } catch (error) {
      console.error('Error while downloading report:', error)
      if (error.response && error.response.data && error.response.data.message) {
        showToast(error.response.data.message, 'danger')
      } else {
        showToast('An unexpected error occurred while downloading the report', 'danger')
      }
    }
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
            backgroundColor: item.monitoringStatus === false ? '#ECFDF3' : '#F2F4F7',
            color: item.monitoringStatus === false ? '#037847' : '#364254',
            border: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: item.monitoringStatus === false ? '#14BA6D' : '#6C778B',
            }}
          ></span>
          {item.monitoringStatus === false ? 'Completed' : 'On-going'}
        </CBadge>
      </td>
    ),
    reportStatus: (item) => (
      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
        <CBadge
          shape="rounded-pill"
          style={{
            fontSize: '.80em',
            padding: '6px 12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: item.reportStatus === true ? '#ECFDF3' : '#fff0e6',
            color: item.reportStatus === true ? '#037847' : '#B91C1C',
            border: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: item.reportStatus === true ? '#14BA6D' : '#DC2626',
            }}
          ></span>
          {item.reportStatus === true ? 'Done' : 'Pending'}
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
        <button className="Btn" onClick={() => viewEcgData(item)} style={{ margin: '0 auto' }}>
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
      <td style={{ textAlign: 'center' }}>
        {item.studyType === 'MCT' && (
          <CButton
            color="primary"
            variant="ghost"
            style={{ textDecoration: 'underline' }}
            onClick={() => fetchECGList(item)}
          >
            View
          </CButton>
        )}
      </td>
    ),
    reportUpload: (item) => (
      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
        <CTooltip content={`Report count: ${item.reportCount}`}>
          <CBadge
            shape="rounded-pill"
            style={{
              fontSize: '.80em',
              padding: '6px 12px',
              display: 'inline-block',
              cursor: 'pointer',
              backgroundColor: '#E9EDFE',
              color: '#000000',
            }}
            onClick={() => handleFileUpload(item)}
          >
            {'Upload report'}
          </CBadge>
        </CTooltip>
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
<<<<<<< HEAD
      {renderToasts}
      <CCard className="rounded-content-card">
        <CCardBody className="animated-content">
          <div className="d-flex justify-content-between align-items-center mb-4">
            {/* Title */}
            <h2>MCT</h2>

            <div className="d-flex gap-2 align-items-center">
              <CInputGroup style={{ maxWidth: '250px' }}>
                <CInputGroupText>
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput placeholder="Search" value={searchQuery} onChange={handleSearch} />
              </CInputGroup>
              <CButton
                color="light"
                className="d-flex align-items-center gap-1 position-relative"
                onClick={() => setPatientFilterModalVisible(true)}
              >
                <CIcon icon={cilFilter} /> Filters
                {filtersApplied && <span className="position-absolute top-0 end-0 filter-dot" />}
              </CButton>
              {renderToasts}
            </div>
          </div>
          {/* Table */}
          <CustomTable
            apiFunction={getHolterPatients}
            columns={patientColumns}
            refresh={refresh}
            apiQueryParams={filters}
            scopedColumns={scopedColumns}
            onUpdateReportStatus={handleUpdateReportStatus}
            stickyColumns={[0, 1, 2, 3]}
          />

          <CModal visible={confirmationModalVisible} onClose={cancelFileUpload} alignment="center">
            <CModalHeader style={{ fontSize: '20px' }}>Confirm Upload</CModalHeader>
            <CModalBody className="d-flex justify-content-center">
              Are you sure you want to upload this report?
            </CModalBody>
            <div
              className="d-flex justify-content-center"
              style={{ gap: '16px', padding: 8, marginBottom: '10px' }}
            >
              <CButton style={{ padding: '4px 8px' }} color="secondary" onClick={cancelFileUpload}>
                Cancel
              </CButton>
              <CButton style={{ padding: '4px 8px' }} color="primary" onClick={confirmFileUpload}>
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
            onSave={applyFilters}
            pageView={pageView}
          />
        </CCardBody>
      </CCard>
=======
      {loading && <Loader/>}
      {!loading && (
        <>
          {renderToasts}
          <CCard className="rounded-content-card">
            <CCardBody className="animated-content">
              <div className="d-flex justify-content-between align-items-center mb-4">
                {/* Title */}
                <h2>HOLTER</h2>
    
                <div className="d-flex gap-2 align-items-center">
                  <CInputGroup style={{ maxWidth: '250px' }}>
                    <CInputGroupText>
                      <CIcon icon={cilSearch} />
                    </CInputGroupText>
                    <CFormInput placeholder="Search" value={searchQuery} onChange={handleSearch} />
                  </CInputGroup>
                  <CButton
                    color="light"
                    className="d-flex align-items-center gap-1 position-relative"
                    onClick={() => setPatientFilterModalVisible(true)}
                  >
                    <CIcon icon={cilFilter} /> Filters
                    {filtersApplied && (
                      <span 
                      className="position-absolute top-0 end-0 filter-dot" />
                    )}
                  </CButton>
                  {renderToasts}
                </div>
              </div>
              {/* Table */}
              <CustomTable
                apiFunction={getHolterPatients}
                columns={patientColumns}
                refresh={refresh}
                apiQueryParams={filters}
                scopedColumns={scopedColumns}
                onUpdateReportStatus={handleUpdateReportStatus}
                // stickyColumns={[0,1,2,3]}
                {...(isDesktop ? { stickyColumns: [0, 1, 2, 3] } : {})}
              />
    
              <CModal visible={confirmationModalVisible} onClose={cancelFileUpload} alignment="center">
                <CModalHeader style={{ fontSize: '20px' }}>Confirm Upload</CModalHeader>
                <CModalBody className="d-flex justify-content-center">
                  Are you sure you want to upload this report?
                </CModalBody>
                <div
                  className="d-flex justify-content-center"
                  style={{ gap: '16px', padding: 8, marginBottom: '10px' }}
                >
                  <CButton style={{ padding: '4px 8px' }} color="secondary" onClick={cancelFileUpload}>
                    Cancel
                  </CButton>
                  <CButton style={{ padding: '4px 8px' }} color="primary" onClick={confirmFileUpload}>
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
                onSave={applyFilters}
                pageView={pageView}
              />
            </CCardBody>
          </CCard>
        </>
      )}
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
    </>
  )
}

export default Dashboard
