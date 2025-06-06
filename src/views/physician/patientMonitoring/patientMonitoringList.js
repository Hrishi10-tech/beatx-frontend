import React, { useState, useEffect, useCallback } from 'react'
import CIcon from '@coreui/icons-react';
import { cilFilter, cilSearch } from '@coreui/icons';
import { CButton, CCard, CCardBody, CFormInput, CInputGroup, CInputGroupText } from '@coreui/react-pro';
import CustomTable from '../../smart-table/CustomTable';
import { getPatientMonitoring, terminateStudy } from '../../../service/physician';
import { renderStatusBadge, normalizeStatus } from '../../../utils/statusBadges';
import patientColumns from './_tableColumns';
import { differenceInDays, differenceInCalendarDays, format, isBefore, isAfter, isValid, differenceInMinutes  } from 'date-fns';
import TerminateStudyModal from '../../../components/models/physician/TerminateStudyModal';
import useToast from 'src/utils/toast.js'
import MonitoringPatientFilterModal from '../../../components/models/physician/MonitoringPatientFilterModal';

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

    const applyFilters = () => {
        const appliedFilters = getValidFilters(tempFilters)
        setFilters(appliedFilters)
        setShowFilterModal(false) 
    }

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

    const scopedColumns = {
        id: (item) => (<td> <strong>{item.id}</strong> </td>),
        patientId: (item) => (<td> <strong>{item.patientId}</strong> </td>),
        fullname: (item) => (<td> <strong>{item.fullname}</strong> </td>),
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
        endDate: (item) => {
            const date = item.endDate ? new Date(item.endDate) : null
            return (
            <td>
                {date && !isNaN(date.getTime()) ? format(date, 'yyyy/MM/dd HH:mm:ss') : '-'}
            </td>
            )
        },
        Duration: (item) => {
            const startDate = item.startDate ? new Date(item.startDate) : null;
            const endDate = item.endDate ? new Date(item.endDate) : null;
            const today = new Date();
        
            if (!startDate || !endDate || isNaN(startDate) || isNaN(endDate)) {
                return <td>-</td>;
            }
        
            const totalDays = differenceInCalendarDays(endDate, startDate) + 1;
            let passedDays = differenceInCalendarDays(today, startDate) + 1;

            if (passedDays < 1) passedDays = 0;
            if (isAfter(today, endDate)) passedDays = totalDays;
        
            const percent = Math.round((passedDays / totalDays) * 100);
        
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
                        backgroundColor: 'green',
                        borderRadius: '3px',
                        transition: 'width 0.3s ease',
                    }}
                    />
                </div>
                </td>
            );
        },
        Daysprescribed: (item) => {
            const startDate = item.startDate ? new Date(item.startDate) : null
            const endDate = item.endDate ? new Date(item.endDate) : null
        
            if (!startDate || !endDate || !isValid(startDate) || !isValid(endDate)) {
              return <td>-</td>
            }
        
            const isSameDay =
              format(startDate, 'yyyy-MM-dd') === format(endDate, 'yyyy-MM-dd')
        
            if (isSameDay) {
              const totalMinutes = differenceInMinutes(endDate, startDate)
              const hours = Math.floor(totalMinutes / 60)
              const minutes = totalMinutes % 60
              const parts = []
              if (hours > 0) parts.push(`${hours} hr${hours > 1 ? 's' : ''}`)
              if (minutes > 0) parts.push(`${minutes} min${minutes > 1 ? 's' : ''}`)
              return <td>{parts.length > 0 ? parts.join(' ') : '0 min'}</td>
            } else {
              const totalDays = differenceInCalendarDays(endDate, startDate) + 1
              return <td>{`${totalDays} day${totalDays > 1 ? 's' : ''}`}</td>
            }
          },
          Terminated: (item) => (
            <td>
              {monitoringStatus === 'ongoing' ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="20px"
                  viewBox="0 -960 960 960"
                  width="20px"
                  fill="red"
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleTerminateModal(item)}
                >
                  <path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q54 0 104-17.5t92-50.5L228-676q-33 42-50.5 92T160-480q0 134 93 227t227 93Zm252-124q33-42 50.5-92T800-480q0-134-93-227t-227-93q-54 0-104 17.5T284-732l448 448Z" />
                </svg>
               ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="20px"
                  viewBox="0 -960 960 960"
                  width="20px"
                  fill="#c0c0c0"
                //   style={{ cursor: 'not-allowed' }}
                >
                  <path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q54 0 104-17.5t92-50.5L228-676q-33 42-50.5 92T160-480q0 134 93 227t227 93Zm252-124q33-42 50.5-92T800-480q0-134-93-227t-227-93q-54 0-104 17.5T284-732l448 448Z" />
                </svg>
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
                                    placeholder="Search"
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

                    <TerminateStudyModal
                    isVisible={showTerminateModal}
                    onClose={() => setShowTerminateModal(false)}
                    onConfirm={() => handleConfirmTerminate(selectedPatientId)}
                    title="Confirm Terminate Study"
                    message="Are you sure you want to terminate the study?"
                    confirmLabel="Terminate"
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