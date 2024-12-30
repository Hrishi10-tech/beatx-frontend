import React, { useContext, useEffect, useState } from 'react';
import { CSmartTable, CFormCheck, CPagination, CPaginationItem } from '@coreui/react-pro';
import { CBadge, CButton } from '@coreui/react-pro'
import { cilCloudDownload } from '@coreui/icons';
import CIcon from '@coreui/icons-react';
import { cilInfo } from '@coreui/icons';
import { Download } from 'lucide-react';
import axios from "axios";
import { apiClient } from '../../../service/api';
import { redirect, useLocation, useNavigate } from 'react-router-dom';
import EcgDatePicker from '../../../components/models/DatePicker';
import { downloadEcgData, getECGList, uploadReport } from '../../../service/technician';
import useToast from 'src/utils/toast.js';
import { calculateAge } from '../../../utils/Utility';
import './CustomTable.css';

const CustomTable = ({
    apiFunction,
    apiQueryParams = {},
    apiBodyParams = {},
    columns,
    searchQuery,
    monitoringStatus,
    pagination = { currentPage: 1, itemsPerPage: 10 },
    refresh
}) => {
    const [data, setData] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(pagination.currentPage);
    const [itemsPerPage] = useState(pagination.itemsPerPage);
    const [DatePickerVisible, setDatePickerVisible] = useState(false);
    const [filteredDate, setFilteredDate] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [patientData, setPatientData] = useState(null);
    const [ecgListPage, setEcgListPage] = useState(null);
    const [reportFile, setReportFile] = useState(null);
    const [fileAction, setFileAction] = useState(null);
    const { showToast, renderToasts } = useToast();
    const [studyId,setStudyId]= useState(null);
    const [uploadFile,setUploadFile]= useState(false);
   
    const navigate=useNavigate()
    const location = useLocation();
    const mctPatients = ['/technician/mct'];
    const isMctPatient = mctPatients.includes(location.pathname);

    const [key, setKey] = useState(0);

    const fetchData = async () => {
        try {
            const response = await apiFunction({
                ...apiQueryParams,
                currentPage,
                itemsPerPage,
                monitoringStatus,
                ...apiBodyParams,
            });
            console.log('mct in customtable', response.patients)
            if(isMctPatient) {
              const filteredPatients = response.patients.filter(patient => 
                patient.monitoringStatus === monitoringStatus
            )
            setData(filteredPatients);
            setKey(prev => prev + 1);
            } else {
              setData(response.patients);
              setKey(prev => prev + 1);
            }
            setTotalItems(response.totalCount);
        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentPage, itemsPerPage, refresh, apiQueryParams, monitoringStatus]);

    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const processPatientData = async (item) => {
        console.log('item', item)
        const patientAge = await calculateAge(item.age)
        const technicianId = localStorage.getItem('id');
        const patientDatas = {
            patientId: item.id,
            patientName: item.fullname,
            patientAge: patientAge,
            technicianId: technicianId,
            physicianId: item.physicianId,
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

    const viewEcgList = async (item) => {
        const patientDatas = await processPatientData(item)
        const startDate = item.startDate;
        const endDate = item.endDate;
        setPatientData(patientDatas);
        setFilteredDate({ startDate, endDate });
        // setDatePickerVisible(true);
        setEcgListPage('ecgList');
    };

    const formatSelectedDate = (date) => {
        const offset = date.getTimezoneOffset(); 
        const adjustedDate = new Date(date.getTime() - offset * 60 * 1000); 
        const isoDate = adjustedDate.toISOString().replace('T', ' ').replace('Z', '');
        const timezoneOffsetHours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
        const timezoneOffsetMinutes = String(Math.abs(offset) % 60).padStart(2, '0');
        const sign = offset > 0 ? '-' : '+'; 
        const timezoneOffset = `${sign}${timezoneOffsetHours}:${timezoneOffsetMinutes}`;
        return `${isoDate}${timezoneOffset}`;
      };

    const fetchECGList = async ()=> {
        // const formattedDate = formatSelectedDate(selectedDate);
        // patientData.selectedDate = formattedDate; 
        // const response = await getECGList({
        //     studyId: studyId,
        //     patientId: patientData.patientId,
        //     physicianId: patientData.physicianId,
        //     filter: selectedDate.toISOString().split('T')[0],
        //     studyType: patientData.studyType,
        // });
        const response = await getECGList({
          studyId: patientData.studyId,
          patientId: patientData.patientId,
          physicianId: patientData.physicianId,
          filter: patientData.startDate,
          studyType: patientData.studyType,
        });

        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
            navigate('/technician/mct/view', {
              state: {
                EcgList: response.data,
                patientData: patientData
              },
            });
        } else {
            showToast('No data found for the selected study.');
        }
    }
    
    // useEffect(() => {
    //     if(selectedDate) {
    //         fetchECGList()
    //     }
    // }, [selectedDate])
    useEffect(() => {
        if(ecgListPage && patientData) {
            fetchECGList()
        }
    }, [ecgListPage && patientData])

    const uploadFileToS3 = async (file, presignedUrl) => {
        try {
            const response = await fetch(presignedUrl, {
                method: "PUT",
                body: file,
                headers: {
                    "Content-Type": file.type,
                },
            });
    
            if (response.ok) {
                console.log("File successfully uploaded to S3!");
                updatePatientReportStatus(patientData.studyId, 'done');
                showToast('Report uploaded successfully');
            } else {
                console.error("Failed to upload file to S3:", response.statusText);
            }
        } catch (error) {
            console.error("Error uploading file to S3:", error);
        }
    };

    const updatePatientReportStatus = (studyId, status) => {
      setData((prevPatients) =>
        prevPatients.map((patient) =>
          patient.studyId === studyId ? { ...patient, reportStatus: status } : patient
        )
      );
    };

    const createFileUpload = async () => {
      if (reportFile && patientData) {
        try {
          if (fileAction === 'upload') {
            const reportData = {
              patientId: patientData.patientId,
              physicianId: patientData.physicianId,
              studyId: patientData.studyId,
              reportType: 'Final',
            };
    
            const preSignedResponse = await uploadReport({ reportData });
            const preSignedUrl = preSignedResponse.data.url;
    
            if (!preSignedUrl) {
              showToast('Patient study not found');
              return;
            }   
            await uploadFileToS3(reportFile, preSignedUrl);
          } else if (fileAction === 'update') {
            console.log('Updating the report...');
          }
        } catch (error) {
          console.error('Error while uploading report:', error);
          if (error.response && error.response.data && error.response.data.message) {
            showToast(error.response.data.message);
          } else {
            showToast('An unexpected error occurred while uploading the report');
          }
        }
      } else {
        showToast('Please select a file and ensure patient data is loaded.');
      }
    };

    useEffect(() => {
        if (reportFile && patientData) {
            createFileUpload();
        }
    }, [reportFile, patientData]);

    const handleFileAction = async (item, action) => {
        setFileAction(action);
        const patientDatas = await processPatientData(item)
        setPatientData(patientDatas)
        document.getElementById('file-upload').click();
    };

    const handleFileUpload = (item) => {
        handleFileAction(item, 'upload');
    };
    
    const handleFileUpdate = (item) => {
        handleFileAction(item, 'update');
    };
    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            setReportFile(file)
        }
    };

    const viewEcgData = async (item) => {
      try {
        const patientDatas = await processPatientData(item)
        setPatientData(patientDatas)
        const reportData = {
            patientId: patientDatas.patientId,
            studyId: patientDatas.studyId,
          }
      
          const preSignedResponse = await downloadEcgData({ reportData });
          const preSignedUrl = preSignedResponse.data.url;
          window.open(preSignedUrl, '_blank');
      
          if(!preSignedUrl) {
              showToast('Patient study not found for downloading report');
              return;
          }
      } catch (error) {
        console.error('Error while downloading report:', error);
        if (error.response && error.response.data && error.response.data.message) {
          showToast(error.response.data.message);
        } else {
          showToast('An unexpected error occurred while downloading the report');
        }
      }
    }

    const filteredData = data?.filter((item) => {
        const searchLower = searchQuery.toLowerCase().trim();
        return (
            item.fullname && item.fullname.toLowerCase().includes(searchLower) 
            // item.firstname && item.firstname.toLowerCase().includes(searchLower) ||
            // item.middlename && item.middlename.toLowerCase().includes(searchLower) 
        );
    });
    return (
      <>
        {renderToasts()}
        <div className="table-containernew">
          <CSmartTable
            key={key}
            items={filteredData}
            columns={columns}
            
            scopedColumns={{
              fullname: (item) => (
                <td>
                  <strong>{item.fullname}</strong>
                </td>
              ),
              monitoringStatus: (item) => (
                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.monitoringStatus === 'completed' ? (
                    <CBadge
                      color="success"
                      shape="rounded-pill"
                      style={{
                        fontSize: '.80em',
                        padding: '6px 12px',
                        display: 'inline-block',
                      }}
                    >
                      Completed
                    </CBadge>
                  ) : (
                    <CBadge
                      color="secondary"
                      shape="rounded-pill"
                      style={{
                        fontSize: '.80em',
                        padding: '6px 12px',
                        display: 'inline-block',
                      }}
                    >
                      On-going
                    </CBadge>
                  )}
                </td>
              ),
              reportStatus: (item) => (
                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.reportStatus === 'done' ? (
                    <CBadge
                      color="success"
                      shape="rounded-pill"
                      style={{
                        fontSize: '.80em',
                        padding: '6px 12px',
                        display: 'inline-block',
                      }}
                    >
                      Done
                    </CBadge>
                  ) : (
                    <CBadge
                      color="secondary"
                      shape="rounded-pill"
                      style={{
                        fontSize: '.80em',
                        padding: '6px 12px',
                        display: 'inline-block',
                      }}
                    >
                      Pending
                    </CBadge>
                  )}
                </td>
              ),
              studyId: (item) => (
                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.studyId}
                </td>
              ),
              ecgData: (item) => (
                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                  {/* <CButton color="" variant="outline" onClick={() => viewEcgData(item)}>
                    <Download />
                  </CButton> */}
                  <button className="Btn" onClick={() => viewEcgData(item)}>
                    <svg
                      class="svgIcon"
                      viewBox="0 0 384 512"
                      height="1em"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M169.4 470.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 370.8 224 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 306.7L54.6 265.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"
                      ></path>
                    </svg>
                    <span class="icon2"></span>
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
                      // onClick={() => viewEcgList(item.id, item.physicianId, item.startDate, item.endDate, item.studyType)}
                      onClick={() => viewEcgList(item)}
                      // onClick={()=>navigate('/technician/mct/view')}
                      // onClick={() => datePicker(item.startDate, item.endDate)}
                    >
                      View
                    </CButton>
                  )}
                </td>
              ),
              reportUpload: (item) => (
                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                  {item.reportUpload === 'upload' ? (
                    <CBadge
                      // color="secondary"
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
                      Upload report
                    </CBadge>
                  ) : (
                    <CBadge
                      // color="primary"
                      shape="rounded-pill"
                      style={{
                        fontSize: '.80em',
                        padding: '6px 12px',
                        display: 'inline-block',
                        cursor: 'pointer',
                        backgroundColor: '#EAECF0',
                        color: '#007bff',
                      }}
                      onClick={() => handleFileUpdate(item)}
                    >
                      Update report
                    </CBadge>
                  )}
                  {/* Hidden file input */}
                  <input
                    type="file"
                    id="file-upload"
                    style={{ display: 'none' }}
                    onChange={(event) => handleFileSelect(event, item)}
                  />
                </td>
              ),
            }}
            tableProps={{
              className: 'csmart-table table-header',
            }}
          />

          <EcgDatePicker
            isVisible={DatePickerVisible}
            onClose={() => setDatePickerVisible(false)}
            filteredDate={filteredDate}
            setSelectedDate={setSelectedDate}
            patientId={patientData?.patientId}
            setStudyId={setStudyId}
            uploadFile={uploadFile}
            setUploadFile={setUploadFile}
           
          />
       
        <div className="pagination-container d-flex align-items-center justify-content-between mt-3">
            <div className="pagination-info">
              {`${(currentPage - 1) * itemsPerPage + 1} - ${Math.min(
                currentPage * itemsPerPage,
                totalItems,
              )} of ${totalItems} items`}
            </div>

            <CPagination align="end">
              <CPaginationItem
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </CPaginationItem>
              <CPaginationItem
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </CPaginationItem>
            </CPagination>
        </div>
        </div>
      </>
    )
};

export default CustomTable;
