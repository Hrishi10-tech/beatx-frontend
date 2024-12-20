import React, { useContext, useEffect, useState } from 'react';
import { CSmartTable, CFormCheck, CPagination, CPaginationItem } from '@coreui/react-pro';
import { CBadge, CButton } from '@coreui/react-pro'
import { cilCloudDownload } from '@coreui/icons';
import CIcon from '@coreui/icons-react';
import { cilInfo } from '@coreui/icons';
import { Download } from 'lucide-react';
import axios from "axios";
import { apiClient } from '../../../service/api';
import { redirect, useNavigate } from 'react-router-dom';
import EcgDatePicker from '../../../components/models/DatePicker';
import { downloadEcgData, getECGList, uploadReport } from '../../../service/technician';
import useToast from 'src/utils/toast.js';
import { calculateAge } from '../../../utils/Utility';

const CustomTable = ({
    apiFunction,
    apiQueryParams = {},
    apiBodyParams = {},
    columns,
    searchQuery,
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
    const [reportFile, setReportFile] = useState(null);
    const [fileAction, setFileAction] = useState(null);
    const { showToast, renderToasts } = useToast();
    const [studyId,setStudyId]= useState(null);
   
    const navigate=useNavigate()

    const fetchData = async () => {
        try {
            const response = await apiFunction({
                ...apiQueryParams,
                currentPage,
                itemsPerPage,
                ...apiBodyParams,
            });
            console.log('mct in customtable', response.patients)
            setData(response.patients);
            setTotalItems(response.totalCount);
        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentPage, itemsPerPage, refresh, apiQueryParams]);

    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const handlePageChange = (newPage) => {
        console.log("newpage and total",newPage, totalPages)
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
        setDatePickerVisible(true);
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
        const formattedDate = formatSelectedDate(selectedDate);
        patientData.selectedDate = formattedDate; 
        const response = await getECGList({
            studyId: studyId,
            patientId: patientData.patientId,
            physicianId: patientData.physicianId,
            filter: selectedDate.toISOString().split('T')[0],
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
            showToast('No data found for the selected date.');
        }
    }
    
    useEffect(() => {
        if(selectedDate) {
            fetchECGList()
        }
    }, [selectedDate])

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
                showToast('Report uploaded successfully');
            } else {
                console.error("Failed to upload file to S3:", response.statusText);
            }
        } catch (error) {
            console.error("Error uploading file to S3:", error);
        }
    };

    const createFileUpload = async() => {
        if(reportFile && patientData) {
            if (fileAction === 'upload') {
                const reportData = {
                  // patientId: patientData.patientId,
                  // physicianId: patientData.physicianId,
                  // studyId: patientData.studyId,
                  patientId: 2,
                  physicianId: 11,
                  studyId: 10,
                  reportType: 'Final',
                }
            
                const preSignedResponse = await uploadReport({ reportData });
                const preSignedUrl = preSignedResponse.data.url;
            
                if(!preSignedUrl) {
                    showToast('Patient study not found');
                    return;
                }
                await uploadFileToS3(reportFile, preSignedUrl);
            } else if (fileAction === 'update') {
                console.log('Updating the report...');
            }
        }
    }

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
            console.log('Selected file:', file);
            setReportFile(file)
        }
    };

    const viewEcgData = async (item) => {
        const patientDatas = await processPatientData(item)
        setPatientData(patientDatas)
        const reportData = {
            // patientId: patientDatas.patientId,
            // physicianId: patientDatas.physicianId,
            // studyId: patientDatas.studyId,
            patientId: 1,
            physicianId: 4,
            studyId: 1,
            reportId: 2,
          }
      
          const preSignedResponse = await downloadEcgData({ reportData });
          const preSignedUrl = preSignedResponse.data.url;
          window.open(preSignedUrl, '_blank');
      
          if(!preSignedUrl) {
              showToast('Patient study not found');
              return;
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
        <div className="table-container">
          <CSmartTable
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
              ecgData: (item) => (
                <td style={{ textAlign: 'center' }}>
                  <CButton color="" variant="outline" onClick={() => viewEcgData(item)}>
                    <Download />
                  </CButton>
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
                  {console.log('upload now', item)}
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
