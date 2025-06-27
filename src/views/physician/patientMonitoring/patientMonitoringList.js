import React, { useState, useEffect, useCallback } from 'react'
import CIcon from '@coreui/icons-react';
import { cilFilter, cilSearch } from '@coreui/icons';
import { CButton, CCard, CCardBody, CFormInput, CInputGroup, CInputGroupText } from '@coreui/react-pro';
import CustomTable from '../../smart-table/CustomTable';
import { downloadReport, getPatientMonitoring, terminateStudy } from '../../../service/physician';
import { renderStatusBadge, normalizeStatus } from '../../../utils/statusBadges';
import patientColumns from './_tableColumns';
import { differenceInDays, differenceInCalendarDays, format, isBefore, isAfter, isValid, differenceInMinutes, parseISO  } from 'date-fns';
import useToast from 'src/utils/toast.js'
import MonitoringPatientFilterModal from '../../../components/models/physician/MonitoringPatientFilterModal';
import { Ban, Download } from 'lucide-react';
import DeleteModal from '../../../components/models/Delete';
const Dashboard = () => {

    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({ monitoringStatus: 'completed' })
    const [filtersApplied, setFiltersApplied] = useState(false)
    const [tempFilters, setTempFilters] = useState({})
    const [refresh, setRefresh] = useState(0);
    const [monitoringStatus, setMonitoringStatus] = useState('completed')
    const [showTerminateModal, setShowTerminateModal] = useState(false)
    const [showFilterModal, setShowFilterModal] = useState(false)
    const [selectedPatientId, setSelectedPatientId] = useState(null);
    const { showToast, renderToasts } = useToast()

    useEffect(() => {
        const filteredKeys = [
            'searchName',
        ]
        const hasFiltersApplied = filteredKeys.some((key) => filters[key])
        setFiltersApplied(hasFiltersApplied)
    }, [filters])

    const handleSearch = (e) => {
        const value = e.target.value
        setSearchQuery(value)
        setFilters((prevFilters) => ({
            ...prevFilters,
            searchName: value.trim(),
        }))
        setRefresh(Date.now())
    }

    const handleMonitoringStatus = (status) => {
        setMonitoringStatus(status)
        setFilters((prevFilters) => ({
            ...prevFilters,
            monitoringStatus: status,
        }))
        setRefresh(Date.now())
    }

    const getValidFilters = (filters) => {
        const filterKeys = [
            { key: 'deviceType', flag: 'isDeviceTypeChecked' },
            { key: 'startDateRange', flag: 'isStartDateChecked' },
            { key: 'daysPrescribedRange', flag: 'isDaysPrescribedChecked' },
            { key: 'duration', flag: 'isDaysPrescribedChecked' }, 
            { key: 'durationType', flag: 'isDaysPrescribedChecked' },
            { key: 'deviceStatus', flag: 'deviceStatusChecked' },
            { key: 'studyStatus', flag: 'studyStatusChecked' },
        ]
        return filterKeys.reduce((appliedFilters, { key, flag }) => {
            if (filters[flag] && filters[key]) {
            appliedFilters[key] = filters[key]
            appliedFilters[flag] = filters[flag]
            }
            return appliedFilters
        }, {})
    }

    const handleFilterChange = (updatedFilters) => {
        setTempFilters(updatedFilters)
    }

    const applyFilters = (tempFilters) => {
        const validFilters = getValidFilters(tempFilters);
        const mergedFilters = {
            monitoringStatus, 
            ...validFilters,
        };
        setFilters(mergedFilters);
        setShowFilterModal(false);
        setRefresh(Date.now());
    };

    useEffect(() => {
        const filteredKeys = [
            'deviceType',
            'startDateRange',
            'daysPrescribedRange',
            'duration',
            'durationType',
            'deviceStatus',
            'studyStatus',
            'searchName',
        ]
        const hasFiltersApplied = filteredKeys.some((key) => filters[key])
        setFiltersApplied(hasFiltersApplied)
    }, [filters])

    const handleTerminateModal = (item) => {
        setSelectedPatientId(item.patientId);
        setShowTerminateModal(true)
    }

    const handleConfirmTerminate = async (patientId) => {
        try {
            await terminateStudy(patientId); 
            setShowTerminateModal(false);
            showToast('Study terminated successfully', 'success')
            setRefresh(Date.now())
        } catch (error) {
            console.error('Failed to terminate study:', error);
        }
    };

    const getReport = async (item) => {
        try {
            if (!item.report || !Array.isArray(item.report) || item.report.length === 0) {
            showToast('Report not available', 'danger')
            return
            }
            const reportData = {
            patientId: item.patientId,
            studyId: item.studyId,
            reportId: item.report[0].id,
            }
            const preSignedResponse = await downloadReport({ reportData })
            const preSignedUrl = preSignedResponse?.data?.url
            if (!preSignedUrl) {
            showToast('Patient study not found for downloading report.', 'danger')
            return
            }
            window.open(preSignedUrl, '_blank')
            showToast('Report downloaded successfully', 'success')
        } catch (error) {
            console.error('Failed to get report:', error)
            showToast('Failed to get report', 'danger')
        }
    }

    const scopedColumns = {
        studyId: (item) => (<td> <strong>{item.studyId}</strong> </td>),
        patientId: (item) => (<td> <strong>{item.patientId}</strong> </td>),
        patientName: (item) => (<td> <strong>{item.patientName}</strong> </td>),
        studyStatus: (item) => (
            <td>{renderStatusBadge(normalizeStatus(item.studyStatus), 'study')}</td>
        ),
        startDate: (item) => {
            const date = item.startDate ? new Date(item.startDate) : null
            return (
            <td>
                {date && !isNaN(date.getTime()) ? format(date, 'yyyy/MM/dd HH:mm:ss') : '-'}
            </td>
            )
        },
        // endDate: (item) => {
        //     const date = item.endDate ? new Date(item.endDate) : null
        //     return (
        //     <td>
        //         {date && !isNaN(date.getTime()) ? format(date, 'yyyy/MM/dd HH:mm:ss') : '-'}
        //     </td>
        //     )
        // },
        endDate: (item) => {
            const dateValue = item.studyStatus === 'terminated' ? item.terminatedDt : item.endDate
            const date = dateValue ? new Date(dateValue) : null
            
            return (
                <td>
                    {date && !isNaN(date.getTime()) ? format(date, 'yyyy/MM/dd HH:mm:ss') : '-'}
                </td>
            )
        },
        duration: (item) => {
            const isValidDate = (date) => date && date !== '-' && !isNaN(new Date(date).getTime())
            const startDate = item.startDate ? new Date(item.startDate) : null;
            let endDate
            if(item.studyStatus === 'terminated' && isValidDate(item.terminatedDt)) {
                endDate = item.terminatedDt ? new Date(item.terminatedDt) : null;
            } else {
                endDate = item.endDate ? new Date(item.endDate) : null;
            }
            const now = new Date();

            if (!startDate || !endDate || isNaN(startDate) || isNaN(endDate)) {
                return <td>-</td>;
            }
            const totalDuration = endDate.getTime() - startDate.getTime();
            let elapsedDuration = now.getTime() - startDate.getTime();
            if (elapsedDuration < 0) {
                elapsedDuration = 0;
            }
            if (now > endDate) {
                elapsedDuration = totalDuration;
            }
            const percent = totalDuration > 0 ? Math.round((elapsedDuration / totalDuration) * 100) : 0;
            const totalDays = differenceInCalendarDays(endDate, startDate) + 1;
            let passedDays = Math.floor(elapsedDuration / (24 * 60 * 60 * 1000));
            if (now >= startDate && passedDays === 0) {
                passedDays = 1;
            }
            return (
                <td style={{ minWidth: '150px', fontSize: '12px' }}>
                    <div className="d-flex justify-content-between mb-1">
                        <span>{`${passedDays} of ${totalDays} days`}</span>
                        <span>{`${percent}%`}</span>
                    </div>
                    <div
                        style={{
                            height: '5px',
                            width: '100%',
                            backgroundColor: '#e0e0e0',
                            borderRadius: '3px',
                        }}
                    >
                        <div
                            style={{
                                width: `${percent}%`,
                                height: '100%',
                                backgroundColor: percent >= 100 ? '#28a745' : '#007bff',
                                borderRadius: '3px',
                                transition: 'width 0.3s ease',
                            }}
                        />
                    </div>
                </td>
            );
        },
        // timePrescribed: (item) => (
        //     <td>{`${item.duration} ${item.durationType}`}</td>
        // ),
        timePrescribed: (item) => {
        const { studyStatus, startDate, terminatedDt, duration, durationType } = item
        const isValidDate = (date) => date && date !== '-' && !isNaN(new Date(date).getTime())
        if (
            studyStatus === 'terminated' &&
            isValidDate(startDate) &&
            isValidDate(terminatedDt)
        ) {
            const start = new Date(startDate)
            const end = new Date(terminatedDt)
            const diffMinutes = differenceInMinutes(end, start)
            let display = ''
            if (diffMinutes < 60) {
            display = `${diffMinutes} Minutes`
            } else if (diffMinutes < 1440) {
            display = `${Math.round(diffMinutes / 60)} Hours`
            } else {
            display = `${Math.round(diffMinutes / 1440)} Days`
            }
            return <td>{display}</td>
        }
        return <td>{`${duration} ${durationType}`}</td>
        },
        downloadReport: (item) => (
            <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                <Download
                size={20}
                onClick={() => getReport(item)}
                className={`${item.report.length > 0 ? 'report-available' : 'download-icon'}`}
                />
            </td>
        ),
          terminated: (item) => (
            <td>
              {monitoringStatus === 'ongoing' ? (
                <Ban 
                size={20} color="#ce2222"
                style={{ cursor: 'pointer' }}
                onClick={() => handleTerminateModal(item)}
                />
               ) : (
                <Ban size={20} color="#858585"/>
              )}
            </td>
          )
          
    }
      

    return (
        <>
            {renderToasts}
            <CCard className="rounded-content-card">
                <CCardBody className="d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4>Patient Monitoring List</h4>
                        <div className="d-flex gap-2 align-items-center">
                            <CInputGroup style={{ maxWidth: '250px' }}>
                                <CInputGroupText>
                                    <CIcon icon={cilSearch} />
                                </CInputGroupText>
                                <CFormInput 
                                    placeholder="Search Name"
                                    value={searchQuery}
                                    onChange={handleSearch}  
                                />
                            </CInputGroup>
                            <div className="d-flex align-items-center">
                                <div className="toggle-container">
                                    <div
                                    className={`option ${monitoringStatus === 'completed' ? 'selected' : 'unselected'}`}
                                    onClick={() => handleMonitoringStatus('completed')}
                                    >
                                    Completed
                                    </div>
                                    <div
                                    className={`option ${monitoringStatus === 'ongoing' ? 'selected' : 'unselected'}`}
                                    onClick={() => handleMonitoringStatus('ongoing')}
                                    >
                                    On-Going
                                    </div>
                                </div>
                            </div>
                            <CButton
                                color="light"
                                className="d-flex align-items-center gap-1 position-relative"
                                onClick={() => {
                                    const appliedFilters = getValidFilters(filters)
                                    setTempFilters(Object.keys(appliedFilters).length > 0 ? appliedFilters : {})
                                    setShowFilterModal(true)
                                }}
                                >
                                <CIcon icon={cilFilter} /> Filters
                            </CButton>
                        </div>
                    </div>
                    <CustomTable
                        apiFunction={getPatientMonitoring}
                        columns={patientColumns}
                        searchQuery={searchQuery}
                        apiQueryParams={filters}
                        refresh={refresh}
                        scopedColumns={scopedColumns}
                        // stickyColumns={[0, 1, 2,]}
                    />

                    <DeleteModal
                        isVisible={showTerminateModal}
                        onClose={() => setShowTerminateModal(false)}
                        confirmDelete={() => handleConfirmTerminate(selectedPatientId)}
                        cancelDelete={() => setShowTerminateModal(false)}
                        text={`Are you sure you want to terminate the study?`}
                    />

                    <MonitoringPatientFilterModal
                        isVisible={showFilterModal}
                        onClose={() => {
                             setTempFilters({})
                             setShowFilterModal(false)
                        }}
                        filters={tempFilters}
                        onFilterChange={handleFilterChange}
                        onSave={() => applyFilters(tempFilters)}
                    />

                </CCardBody>    
            </CCard>
        </>
    );
}

export default Dashboard;