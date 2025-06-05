import React, { useState, useEffect, useCallback } from 'react'
import CIcon from '@coreui/icons-react';
import { cilFilter, cilPlus, cilSearch } from '@coreui/icons';
import { CButton, CCard, CCardBody, CFormInput, CInputGroup, CInputGroupText } from '@coreui/react-pro';
import CustomTable from '../../smart-table/CustomTable';
import { getPatients, getDeviceTypeInfo, patientInfo, terminateStudy } from '../../../service/physician';
import patientColumns from './_tableColumns';
import { format } from 'date-fns';
import { renderStatusBadge, normalizeStatus } from '../../../utils/statusBadges';
import { BookHeart, Info } from 'lucide-react';
import StudyAssignModal from '../../../components/models/physician/StudyAssignModal';
import PatientFilterModal from '../../../components/models/physician/PatientFilterModal';
import PatientInfoModal from '../../../components/models/physician/PatientInfoModal ';
import AddPatientModal from '../../../components/models/physician/AddPatientModal';
import useToast from 'src/utils/toast.js'
import TerminateStudyModal from '../../../components/models/physician/TerminateStudyModal';

const Dashboard = () => {

    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({})
    const [filtersApplied, setFiltersApplied] = useState(false)
    const [tempFilters, setTempFilters] = useState({})
    const [refresh, setRefresh] = useState(0);
    const [showStudyAssignModal, setShowStudyAssignModal] = useState(false)
    const [showPatientInfoModal, setShowPatientInfoModal] = useState(false)
    const [showAddPatientModal, setShowAddPatientModal] = useState(false)
    const [showFilterModal, setShowFilterModal] = useState(false)
    const [patientDatas, setPatientDatas] = useState(null)
    const [deviceDatas, setDeviceDatas] = useState(null)
    const [selectedPatientId, setSelectedPatientId] = useState(null)
    const [showUnAssignModal, setShowUnAssignModal] = useState(false)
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

    const getValidFilters = (filters) => {
        const filterKeys = [
            { key: 'createdDateRange', flag: 'isCreatedDateChecked' },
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
        setShowStudyAssignModal(false) 
    }

    useEffect(() => {
        const filteredKeys = [
          'createdDateRange',
          'deviceStatus',
          'studyStatus',
          'searchName',
        ]
        const hasFiltersApplied = filteredKeys.some((key) => filters[key])
        setFiltersApplied(hasFiltersApplied)
    }, [filters])

    const handleStudyAssignModal = async(item) => {
        const patientData = {
            id: item.patientId,
            name: item.patientName,
            deviceStatus: item.deviceStatus,
            studyStatus: item.studyStatus,
        }
        setPatientDatas(patientData)
        const devices = await getDeviceTypeInfo()
        setDeviceDatas(devices)
        setShowStudyAssignModal(true)
    }

    const handleStudyUnAssignModal = (item) => {
        setSelectedPatientId(item.patientId);
        setShowUnAssignModal(true);
    }

    const handleConfirmUnAssign = async (patientId) => {
        try {
            await terminateStudy(patientId); 
            setShowUnAssignModal(false);
            showToast('Device assigned successfully', 'success')
            setRefresh(Date.now())
        } catch (error) {
            console.error('Failed to terminate study:', error);
        }
    };

    const handleInfoModal = async(item) => {
        const patientData = await patientInfo(item.patientId)
        if (patientData) {
            setPatientDatas(patientData)
            setShowPatientInfoModal(true)
        } else {
            console.log('No patient data found for ID', item.patientId)
        }
    }

    const handleAddPatientModal = () => {
        setShowAddPatientModal(true)
    }
    

    const scopedColumns = {
        fullname: (item) => (<td> <strong>{item.patientName}</strong> </td>),
        id: (item) => (<td> <strong>{item.patientId}</strong> </td>),
        createdDt: (item) => (
            <td>
              {item.createdDt ? format(new Date(item.createdDt), 'yyyy/MM/dd HH:mm:ss') : '-'}
            </td>
        ),
        deviceStatus: (item) => (
            <td>
                {item.status === 'completed' || item.status === 'terminated' ? (
                    renderStatusBadge(normalizeStatus('Un-Assigned - In-active'), 'device')
                ) : item.deviceStatus === 'Assigned - Active' ? (
                renderStatusBadge(normalizeStatus('Assigned'), 'device')
                ) : (
                    renderStatusBadge(normalizeStatus(item.deviceStatus), 'device')
                )}
            </td>
        ),
        status: (item) => (
            <td>{renderStatusBadge(normalizeStatus(item.status), 'study')}</td>
        ),
        info: (item) => (
            <td style={{ minWidth: '100px' }}>
                <Info
                onClick={() => handleInfoModal(item)}
                size={20} strokeWidth={2} style={{ color: '#4D4D4D', cursor: 'pointer' }} aria-disabled={true} />
            </td>
        ),
        assign: (item) => {
            const isUnassigned = item.deviceStatus === 'Un-Assigned - In-active' || item.status === 'terminated' || item.status === 'completed' || item.deviceStatus === '-';
            const ToTerminate = item.status === 'inactive'

            return (
                <td style={{ minWidth: '100px' }}>
                    <BookHeart 
                        onClick={() => {
                            if (isUnassigned) {
                                handleStudyAssignModal(item);
                            } else if (ToTerminate) {
                                handleStudyUnAssignModal(item);
                            }
                        }}
                        size={20}
                        strokeWidth={2}
                        style={{
                            color: isUnassigned ? '#4d4d4d' : ToTerminate ? '#d63333' : '#c0c0c0',
                            cursor: isUnassigned  || ToTerminate ? 'pointer' : 'not-allowed',
                            opacity: isUnassigned || ToTerminate ? 1 : 0.5,
                            transition: 'opacity 0.2s ease',
                        }}
                        title={isUnassigned ? 'Assign Study' : 'Already Assigned'}
                    />
                </td>
            )
        }
        
    }

    return (
        <>
            {renderToasts}
            <CCard className="rounded-content-card">
                <CCardBody className="d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4>Patient List</h4>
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
                            <CButton
                            color="primary"
                            className="d-flex align-items-center gap-1 text-white"
                            onClick={handleAddPatientModal}
                            >
                            <CIcon icon={cilPlus} /> 
                                <span style={{ whiteSpace: 'nowrap' }}>Add Patient</span>
                            </CButton>
                        </div>
                    </div>
                    <CustomTable
                        apiFunction={getPatients}
                        columns={patientColumns}
                        searchQuery={searchQuery}
                        apiQueryParams={filters}
                        refresh={refresh}
                        scopedColumns={scopedColumns}
                        // stickyColumns={[0, 1, 2,]}
                    />

                    <StudyAssignModal
                        isVisible={showStudyAssignModal}
                        onClose={() => setShowStudyAssignModal(false)}
                        patientData={patientDatas}
                        deviceData={deviceDatas}
                        filters={tempFilters}
                        onFilterChange={handleFilterChange}
                        onSave={() => applyFilters(tempFilters)}
                        refresh={setRefresh}
                    />

                    <PatientInfoModal
                        isVisible={showPatientInfoModal}
                        onClose={() => setShowPatientInfoModal(false)}
                        patientData={patientDatas}
                    />

                    <AddPatientModal 
                        isVisible={showAddPatientModal}
                        onClose={() => setShowAddPatientModal(false)}
                        refresh={setRefresh}
                    />

                    <TerminateStudyModal
                    isVisible={showUnAssignModal}
                    onClose={() => setShowUnAssignModal(false)}
                    onConfirm={() => handleConfirmUnAssign(selectedPatientId)}
                    title="Confirm Unassign Device"
                    message="Are you sure you want to unassign the device from this patient?"
                    confirmLabel="Unassign"
                    />

                    <PatientFilterModal 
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