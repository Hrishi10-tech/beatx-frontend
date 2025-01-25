import React, { useCallback, useEffect, useRef, useState } from 'react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput, CRow, CCol, CModal, CModalHeader, CModalBody, CModalFooter, CBadge, CTooltip } from '@coreui/react-pro'
import { downloadEcgData, getECGList, getMCTPatients, uploadReport } from '../../../service/technician'
import patientColumns from './_tableColumns'
import { cilSearch, cilFilter, } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import PatientFilterModal from '../../../components/models/technician/TechnicianPatientFilter'
import useToast from 'src/utils/toast.js';
import CustomTable from '../mct-smart-table/CustomTable'
import '../mct-smart-table/CustomTable.css'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { calculateAge } from '../../../utils/Utility'

const Dashboard = () => {
  const [PatientFiltermodalVisible, setPatientFilterModalVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('');
  const [monitoringStatus, setMonitoringStatus] = useState('completed');
  const [pageView, setPageView] = useState('MCT')
  const [isFilterActive, setIsFilterActive] = useState(false);
  const { renderToasts } = useToast();
  
  
  const debounceTimeout = useRef(null);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      const updatedFilters = { ...filters, searchQuery: value };
      setFilters(updatedFilters);
    }, 500); 
  };

  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  const [filters, setFilters] = useState({}); 
  const [tempFilters, setTempFilters] = useState({}); 

  const handleFilterChange = (updatedFilters) => {
    setTempFilters(updatedFilters); 
  }

  const applyFilters = () => {
    setFilters(tempFilters); 
    setPatientFilterModalVisible(false); 
  }

  useEffect(() => {
    if (Object.keys(filters).length > 0) {
      setIsFilterActive(true);
    } else {
      setIsFilterActive(false);
    }
  }, [filters]);

  useEffect(() => {
    if(Object.keys(filters).length === 1 && searchQuery.length === 0) {
      setIsFilterActive(false)
    }
  }, [searchQuery, filters])

  const headingStyle = {
    marginBottom: '0', 
    marginRight: '8px', 
    fontWeight: 600,
    color: '#98A0B4',
    fontSize: '15px',
    whiteSpace: 'nowrap', // Prevent text wrapping
    display: 'inline-block', // Change to inline-block
  };

  const toggleContainerStyle = {
    display: 'flex',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid #F2F4F7',
    width: 'auto', // Change from 100% to auto
    minWidth: '200px', // Add minimum width if needed
    cursor: 'pointer',
    backgroundColor: '#F2F4F7',
    justifyContent: 'space-between',
    height: '38px',
  };
  
  // const optionStyle = {
  //   flex: 1,
  //   textAlign: 'center',
  //   display: 'flex',
  //   alignItems: 'center', // Vertically center text
  //   justifyContent: 'center',
  //   padding: '0 12px', // Wider padding for more spacing
  //   fontWeight: 'bold',
  //   fontSize: '14px',
  // };
  
  // const selectedStyle = {
  //   ...optionStyle,
  //   backgroundColor: '#407BFF',
  //   color: '#fff',
  //   borderRadius: '20px',
  //   transition: 'background-color 0.3s, color 0.3s',
  // };
  
  // const unselectedStyle = {
  //   ...optionStyle,
  //   backgroundColor: '#F2F4F7',
  //   // color: '#98A0B4',
  //   color: '#407BFF',
  // };

  const navigate = useNavigate()
  const [patientData, setPatientData] = useState(null)
  const [reportFile, setReportFile] = useState(null)
  const [confirmationModalVisible, setConfirmationModalVisible] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [updateReportStatus, setUpdateReportStatus] = useState(null);

  const processPatientData = async (item) => {
    console.log('item', item)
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
      startDate: item.startDate,
      endDate: item.endDate,
      mdnStartDate: item.mdnStartDate,
      mdnEndDate: item.mdnEndDate,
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
      toast.info('No data found for the selected study.')
    }
  }

    const handleUpdateReportStatus = useCallback((updateFn) => {
      setUpdateReportStatus(() => updateFn);
    }, []); // Empty dependency array since it never needs to change

    const uploadFileToS3 = async (file, presignedUrl) => {
      console.log('file and presignedUrl', file, presignedUrl)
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
            console.log('updateReportStatus, patientData',updateReportStatus, patientData)
            updateReportStatus(patientData.studyId, 'done');
          }
          toast.success('Report uploaded successfully')
        } else {
          console.error('Failed to upload file to S3:', response.statusText)
        }
      } catch (error) {
        console.error('Error uploading file to S3:', error)
      }
    }
  
    const createFileUpload = async (file) => {
      console.log('file and patient', file, patientData)
      if (file && patientData) {
        try {
          const reportData = {
            patientId: patientData.patientId,
            physicianId: patientData.physicianId,
            studyId: patientData.studyId,
            reportType: 'Final',
          }

          const preSignedResponse = await uploadReport({ reportData })
          const preSignedUrl = preSignedResponse.data.url
          // const preSignedUrl = 'url'
  
          if (!preSignedUrl) {
            toast.info('Patient study not found')
            return
          }
          await uploadFileToS3(file, preSignedUrl)
        } catch (error) {
          console.error('Error while uploading report:', error)
          if (error.response && error.response.data && error.response.data.message) {
            toast.error(error.response.data.message)
          } else {
            toast.error('An unexpected error occurred while uploading the report')
          }
        }
      } 
      else {
        toast.warning('Please select a file and ensure patient data is loaded.')
      }
      setConfirmationModalVisible(false);
    }
  
    const handleFileUpload = async (item) => {
      const patientDatas = await processPatientData(item)
      setPatientData(patientDatas)
      document.getElementById('file-upload').click()
    }
  
    const handleFileSelect = (event) => {
      const file = event.target.files[0];
      if (file) {
        setSelectedFile(file); 
        setConfirmationModalVisible(true); 
      }
    };
  
    const confirmFileUpload = async () => {
      if (selectedFile) {
        await createFileUpload(selectedFile);
        setSelectedFile(null);
      }
      setConfirmationModalVisible(false);
    };
    
    const cancelFileUpload = () => {
      setSelectedFile(null); 
      setConfirmationModalVisible(false); 
    };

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
        toast.error('Patient study not found for downloading report')
        return
      }
    } catch (error) {
      console.error('Error while downloading report:', error)
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error('An unexpected error occurred while downloading the report')
      }
    }
  }

  const scopedColumns = {
    studyId: (item) => <td className="sticky-cell">{item.studyId}</td>,
    fullname: (item) => (
      <td>
        <strong>{item.fullname}</strong>
      </td>
    ),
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
          >
          </span>
          {item.monitoringStatus === 'completed' ? 'Completed' : 'On-going'}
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
            backgroundColor: item.reportStatus === 'done' ? '#ECFDF3' : '#fff0e6',
            color: item.reportStatus === 'done' ? '#037847' : '#B91C1C',
            border: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: item.reportStatus === 'done' ? '#14BA6D' : '#DC2626',
            }}
          ></span>
          {item.reportStatus === 'done' ? 'Done' : 'Pending'}
        </CBadge>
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
              backgroundColor: item.reportUpload === 'upload' ? '#E9EDFE' : '#EAECF0',
              color: item.reportUpload === 'upload' ? '#000000' : '#007bff',
            }}
            onClick={() => handleFileUpload(item)}
          >
            {item.reportUpload === 'upload' ? 'Upload report' : 'Update report'}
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
    )
  }

  return (
    <>
    <CCard className="rounded-content-card">
      <CCardBody className="animated-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Title */}
          <h2>MCT</h2>

          <div className="d-flex gap-3 align-items-center">
            <CInputGroup style={{ maxWidth: '250px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput placeholder="Patient Name" value={searchQuery} onChange={handleSearch}/>
            </CInputGroup>

            <div className="d-flex align-items-center">
  {/* Monitoring Status Heading */}
  <div className="toggle-container">
    <div
      className={`optionStyle ${monitoringStatus === 'completed' ? 'selectedStyle' : 'unselectedStyle'}`}
      // style={monitoringStatus === 'completed' ? selectedStyle : unselectedStyle}
      onClick={() => setMonitoringStatus('completed')}
    >
      Completed
    </div>
    <div
      className={`optionStyle ${monitoringStatus === 'ongoing' ? 'selectedStyle' : 'unselectedStyle'}`}
      // style={monitoringStatus === 'completed' ? selectedStyle : unselectedStyle}
      onClick={() => setMonitoringStatus('ongoing')}
    >
      On-Going
    </div>
  </div>
</div>


            <CButton color="light" className="d-flex align-items-center gap-1" onClick={() => {setPatientFilterModalVisible(true); setTempFilters({});}}>
              {isFilterActive && (
                <span
                  style={{ width: '10px', height: '10px', backgroundColor: 'green', borderRadius: '50%', }}
                ></span>
              )}
              <CIcon icon={cilFilter} /> Filters
            </CButton>
      {renderToasts}
          </div>
        </div>
        {/* Table */}
        <CustomTable apiFunction={getMCTPatients} columns={patientColumns} searchQuery={searchQuery} apiQueryParams={filters} monitoringStatus={monitoringStatus} scopedColumns={scopedColumns}
         onUpdateReportStatus={handleUpdateReportStatus}/>
        
        <CModal visible={confirmationModalVisible} onClose={cancelFileUpload} alignment="center">
          <CModalHeader style={{ fontSize: '20px' }}>Confirm Upload</CModalHeader>
          <CModalBody className="d-flex justify-content-center">
            Are you sure you want to upload this report?
          </CModalBody>
          <div className="d-flex justify-content-center" style={{ gap: '16px', padding: 8, marginBottom: '10px' }}>
            <CButton style={{  padding: '4px 8px' }} color="secondary" onClick={cancelFileUpload}>
              Cancel
            </CButton>
            <CButton style={{  padding: '4px 8px' }} color="primary" onClick={confirmFileUpload}>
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
        onSave={() => { applyFilters(tempFilters) }}
        setIsFilterActive={setIsFilterActive}
        pageView={pageView}
      />  

      </CCardBody>
    </CCard>
    </>
  )
}

export default Dashboard
