import React, { useState, useEffect } from 'react';
import {
    CRow,
    CCol,
    CFormInput,
    CFormCheck,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CFormLabel,
    CTable,
    CTableHead,
    CTableRow,
    CTableHeaderCell,
    CTableBody,
    CTableDataCell
} from '@coreui/react-pro';

const NotificationCriteria = ({ data, onChange, onBack, onFinish }) => {
    const [formData, setFormData] = useState(data);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setFormData(data);
    }, [data]);

    const validationRules = {
        urgentNotifications: {
            bradycardia: {
                rates: { min: 25, max: 50 },
                durations: { min: 6, max: 60 }
            },
            tachycardia: {
                rates: { min: 120, max: 220 },
                durations: { min: 6, max: 60 }
            },
            newOnsetAtrialFibrillation: {
                durations: { min: 6, max: 60 }
            },
            atrialFibrillationFlutter: {
                rates: { min: 120, max: 220 },
                durations: { min: 6, max: 60 }
            },
            pauseAsystole: {
                rates: { min: 120, max: 220 },
                durations: { min: 3, max: null } // min 3, max no threshold
            }
        },
        emergentNotifications: {
            rapidVentricularTachycardia: {
                rates: { min: 150, max: 220 },
                durations: { min: 4, max: 10 }
            },
            sustainedVentricularTachycardia: {
                rates: { min: 120, max: 220 },
                durations: { min: 6, max: 60 }
            }
        },
        mandatoryNotifications: {
            pause: {
                durations: { fixed: true } // Fixed values
            },
            serverTachycardia: {
                rates: { fixed: true },
                durations: { fixed: true }
            },
            sustainedVentricularTachycardia: {
                rates: { fixed: true },
                durations: { fixed: true }
            },
            asystoleVentricularStandstill: {
                rates: { fixed: true },
                durations: { fixed: true }
            }
        }
    };

    const validateField = (section, event, field, value) => {
        const rules = validationRules[section]?.[event];
        if (!rules) return null;

        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
            return 'Please enter a valid number';
        }

        let fieldRules;
        if (field.includes('Rate') || field === 'rate') {
            fieldRules = rules.rates;
        } else if (field.includes('Duration') || field === 'duration') {
            fieldRules = rules.durations;
        }

        if (!fieldRules) return null;

        // if (fieldRules.fixed) {
        //     return 'This value is fixed and cannot be changed';
        // }

        if (fieldRules.min !== undefined && numValue < fieldRules.min) {
            return `Value must be at least ${fieldRules.min}`;
        }

        if (fieldRules.max !== undefined && fieldRules.max !== null && numValue > fieldRules.max) {
            return `Value must not exceed ${fieldRules.max}`;
        }

        return null;
    };

    const handleInputChange = (section, event, field, value) => {
        const updatedData = {
            ...formData,
            [section]: {
                ...formData[section],
                [event]: {
                    ...formData[section][event],
                    [field]: value
                }
            }
        };
        setFormData(updatedData);
        onChange(updatedData);
        // Validate the field
        const fieldKey = `${section}.${event}.${field}`;
        const error = validateField(section, event, field, value);
        setErrors(prev => ({
            ...prev,
            [fieldKey]: error
        }));
    };

    const handleCheckboxChange = (section, event, checked) => {
        const updatedData = {
            ...formData,
            [section]: {
                ...formData[section],
                [event]: {
                    ...formData[section][event],
                    enabled: checked
                }
            }
        };
        setFormData(updatedData);
        onChange(updatedData);
    };

    const validateForm = () => {
        const newErrors = {};
        let hasErrors = false;

        // Validate all fields
        Object.keys(validationRules).forEach(section => {
            Object.keys(validationRules[section]).forEach(event => {
                const eventData = formData[section]?.[event];
                if (!eventData) return;

                Object.keys(eventData).forEach(field => {
                    if (field === 'enabled') return;
                    
                    const error = validateField(section, event, field, eventData[field]);
                    if (error) {
                        const fieldKey = `${section}.${event}.${field}`;
                        newErrors[fieldKey] = error;
                        hasErrors = true;
                    }
                });
            });
        });

        setErrors(newErrors);
        return !hasErrors;
    };

    const handleSubmit = () => {
        if(validateForm()) {
            onFinish(formData);
        }
    }

    const getFieldError = (section, event, field) => {
        const fieldKey = `${section}.${event}.${field}`;
        return errors[fieldKey];
    };

    const renderInputWithValidation = (section, event, field, value, onChange, style = {}, unit = '') => {
        const error = getFieldError(section, event, field);
        const isFixed = validationRules[section]?.[event]?.[field.includes('Rate') || field === 'rate' ? 'rates' : 'durations']?.fixed;
        
        return (
            <div className="d-flex flex-column">
                <CFormInput
                    size="sm"
                    value={value}
                    onChange={onChange}
                    style={{ 
                        ...style, 
                        borderColor: error ? '#dc3545' : (isFixed ? '#6c757d' : ''),
                        backgroundColor: isFixed ? '#f8f9fa' : ''
                    }}
                    disabled={isFixed}
                />
                {error && (
                    <small className="text-danger mt-1" style={{ fontSize: '0.75rem' }}>
                        {error}
                    </small>
                )}
            </div>
        );
    };

    const renderEmergentNotifications = () => {
        const emergent = formData.emergentNotifications;
    
        return (
            <CTable bordered responsive>
                <CTableHead>
                    <CTableRow>
                        <CTableHeaderCell>Events</CTableHeaderCell>
                        <CTableHeaderCell>Rate</CTableHeaderCell>
                        <CTableHeaderCell>Duration</CTableHeaderCell>
                        <CTableHeaderCell>Status</CTableHeaderCell>
                    </CTableRow>
                </CTableHead>
                <CTableBody>
    
                    {/* Ventricular Fibrillation/Torsades de Points */}
                    <CTableRow>
                        <CTableDataCell>Ventricular Fibrillation/Torsades de Points</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={emergent.ventricularFibrillation.enabled}
                                onChange={(e) => handleCheckboxChange('emergentNotifications', 'ventricularFibrillation', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
    
                    {/* Rapid Ventricular Tachycardia */}
                    <CTableRow>
                        <CTableDataCell rowSpan={2}>Rapid Ventricular Tachycardia</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    'rapidVentricularTachycardia',
                                    'asymptomaticRate',
                                    emergent.rapidVentricularTachycardia.asymptomaticRate,
                                    (e) => handleInputChange('emergentNotifications', 'rapidVentricularTachycardia', 'asymptomaticRate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    'rapidVentricularTachycardia',
                                    'asymptomaticDuration',
                                    emergent.rapidVentricularTachycardia.asymptomaticDuration,
                                    (e) => handleInputChange('emergentNotifications', 'rapidVentricularTachycardia', 'asymptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>bts</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={emergent.rapidVentricularTachycardia.enabled}
                                onChange={(e) => handleCheckboxChange('emergentNotifications', 'rapidVentricularTachycardia', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                    <CTableRow>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    'rapidVentricularTachycardia',
                                    'symptomaticRate',
                                    emergent.rapidVentricularTachycardia.symptomaticRate,
                                    (e) => handleInputChange('emergentNotifications', 'rapidVentricularTachycardia', 'symptomaticRate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    'rapidVentricularTachycardia',
                                    'symptomaticDuration',
                                    emergent.rapidVentricularTachycardia.symptomaticDuration,
                                    (e) => handleInputChange('emergentNotifications', 'rapidVentricularTachycardia', 'symptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>bts</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>
    
                    {/* Sustained Ventricular Tachycardia */}
                    <CTableRow>
                        <CTableDataCell>Sustained Ventricular Tachycardia</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>≥</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    'sustainedVentricularTachycardia',
                                    'rate',
                                    emergent.sustainedVentricularTachycardia.rate,
                                    (e) => handleInputChange('emergentNotifications', 'sustainedVentricularTachycardia', 'rate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>≥</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    'sustainedVentricularTachycardia',
                                    'duration',
                                    emergent.sustainedVentricularTachycardia.duration,
                                    (e) => handleInputChange('emergentNotifications', 'sustainedVentricularTachycardia', 'duration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={emergent.sustainedVentricularTachycardia.enabled}
                                onChange={(e) => handleCheckboxChange('emergentNotifications', 'sustainedVentricularTachycardia', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
    
                    {/* Asystole/Ventricular Standstill */}
                    <CTableRow>
                        <CTableDataCell>Asystole/Ventricular Standstill (≥/= 6 secs)</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={emergent.asystoleVentricularStandstill.enabled}
                                onChange={(e) => handleCheckboxChange('emergentNotifications', 'asystoleVentricularStandstill', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                </CTableBody>
            </CTable>
        );
    };
    
    const renderUrgentNotifications = () => {
        const urgent = formData.urgentNotifications;
        
        return (
            <CTable bordered responsive>
                <CTableHead>
                    <CTableRow>
                        <CTableHeaderCell>Events</CTableHeaderCell>
                        <CTableHeaderCell>Rate</CTableHeaderCell>
                        <CTableHeaderCell>Duration</CTableHeaderCell>
                        <CTableHeaderCell>Status</CTableHeaderCell>
                    </CTableRow>
                </CTableHead>
                <CTableBody>
                    {/* Bradycardia */}
                    <CTableRow>
                        <CTableDataCell rowSpan={2}>Bradycardia (all rhythms)</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'bradycardia', 
                                    'asymptomaticRate',
                                    urgent.bradycardia.asymptomaticRate,
                                    (e) => handleInputChange('urgentNotifications', 'bradycardia', 'asymptomaticRate', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'bradycardia', 
                                    'asymptomaticDuration',
                                    urgent.bradycardia.asymptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'bradycardia', 'asymptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={urgent.bradycardia.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'bradycardia', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                    <CTableRow>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'bradycardia', 
                                    'symptomaticRate',
                                    urgent.bradycardia.symptomaticRate,
                                    (e) => handleInputChange('urgentNotifications', 'bradycardia', 'symptomaticRate', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'bradycardia', 
                                    'symptomaticDuration',
                                    urgent.bradycardia.symptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'bradycardia', 'symptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>

                    {/* Tachycardia */}
                    <CTableRow>
                        <CTableDataCell rowSpan={2}>Tachycardia (all rhythms)</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'tachycardia', 
                                    'asymptomaticRate',
                                    urgent.tachycardia.asymptomaticRate,
                                    (e) => handleInputChange('urgentNotifications', 'tachycardia', 'asymptomaticRate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'tachycardia', 
                                    'asymptomaticDuration',
                                    urgent.tachycardia.asymptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'tachycardia', 'asymptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={urgent.tachycardia.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'tachycardia', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                    <CTableRow>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'tachycardia', 
                                    'symptomaticRate',
                                    urgent.tachycardia.symptomaticRate,
                                    (e) => handleInputChange('urgentNotifications', 'tachycardia', 'symptomaticRate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'tachycardia', 
                                    'symptomaticDuration',
                                    urgent.tachycardia.symptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'tachycardia', 'symptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>

                    {/* New Onset Atrial Fibrillation/flutter */}
                    <CTableRow>
                        <CTableDataCell>New Onset Atrial Fibrillation/flutter</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{urgent.newOnsetAtrialFibrillation.rate}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'newOnsetAtrialFibrillation', 
                                    'duration',
                                    urgent.newOnsetAtrialFibrillation.duration,
                                    (e) => handleInputChange('urgentNotifications', 'newOnsetAtrialFibrillation', 'duration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={urgent.newOnsetAtrialFibrillation.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'newOnsetAtrialFibrillation', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>

                    {/* Atrial Fibrillation/Flutter */}
                    <CTableRow>
                        <CTableDataCell rowSpan={2}>Atrial Fibrillation/Flutter</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'atrialFibrillationFlutter', 
                                    'asymptomaticRate',
                                    urgent.atrialFibrillationFlutter.asymptomaticRate,
                                    (e) => handleInputChange('urgentNotifications', 'atrialFibrillationFlutter', 'asymptomaticRate', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'atrialFibrillationFlutter', 
                                    'asymptomaticDuration',
                                    urgent.atrialFibrillationFlutter.asymptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'atrialFibrillationFlutter', 'asymptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={urgent.atrialFibrillationFlutter.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'atrialFibrillationFlutter', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                    <CTableRow>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'atrialFibrillationFlutter', 
                                    'symptomaticRate',
                                    urgent.atrialFibrillationFlutter.symptomaticRate,
                                    (e) => handleInputChange('urgentNotifications', 'atrialFibrillationFlutter', 'symptomaticRate', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'atrialFibrillationFlutter', 
                                    'symptomaticDuration',
                                    urgent.atrialFibrillationFlutter.symptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'atrialFibrillationFlutter', 'symptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>

                    {/* Pause/Asystole */}
                    <CTableRow>
                        <CTableDataCell rowSpan={2}>Pause/Asystole</CTableDataCell>
                        <CTableDataCell>-</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Asymptomatic ≥/=</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'pauseAsystole', 
                                    'asymptomaticDuration',
                                    urgent.pauseAsystole.asymptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'pauseAsystole', 'asymptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={urgent.pauseAsystole.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'pauseAsystole', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                    <CTableRow>
                        <CTableDataCell>-</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥</span>
                                {renderInputWithValidation(
                                    'urgentNotifications', 
                                    'pauseAsystole', 
                                    'symptomaticDuration',
                                    urgent.pauseAsystole.symptomaticDuration,
                                    (e) => handleInputChange('urgentNotifications', 'pauseAsystole', 'symptomaticDuration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>

                    {/* 2ND DEGREE AVB, TYPE II/AHB */}
                    <CTableRow>
                        <CTableDataCell>2ND DEGREE AVB, TYPE II/AHB</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={urgent.secondDegreeAVB.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'secondDegreeAVB', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>

                    {/* 3rd Degree AVB/AVD */}
                    <CTableRow>
                        <CTableDataCell>3rd Degree AVB/AVD</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={urgent.thirdDegreeAVB.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'thirdDegreeAVB', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>

                    {/* Failure to sense/capture */}
                    <CTableRow>
                        <CTableDataCell>Failure to sense/capture</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>All Events</CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={urgent.failureToSense.enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', 'failureToSense', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                </CTableBody>
            </CTable>
        );
    };

    const renderMandatoryNotifications = () => {
        const mandatory = formData.mandatoryNotifications;
        
        return (
            <CTable bordered responsive>
                <CTableHead>
                    <CTableRow>
                        <CTableHeaderCell>Events</CTableHeaderCell>
                        <CTableHeaderCell>Rate</CTableHeaderCell>
                        <CTableHeaderCell>Duration</CTableHeaderCell>
                        <CTableHeaderCell>Status</CTableHeaderCell>
                    </CTableRow>
                </CTableHead>
                <CTableBody>

                    {/* Pause */}
                    <CTableRow>
                        <CTableDataCell>Pause</CTableDataCell>
                        <CTableDataCell>-</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>All Duration ≥/=</span>
                                {renderInputWithValidation(
                                    'mandatoryNotifications', 
                                    'pause', 
                                    'duration',
                                    mandatory.pause.duration,
                                    (e) => handleInputChange('mandatoryNotifications', 'pause', 'duration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>secs</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={mandatory.pause.enabled}
                                onChange={(e) => handleCheckboxChange('mandatoryNotifications', 'pause', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>

                    {/* Server Tachycardia */}
                    <CTableRow>
                        <CTableDataCell>Server Tachycardia(All rhythms)</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>≥/=</span>
                                {renderInputWithValidation(
                                    'mandatoryNotifications', 
                                    'serverTachycardia', 
                                    'rate',
                                    mandatory.serverTachycardia.rate,
                                    (e) => handleInputChange('mandatoryNotifications', 'serverTachycardia', 'rate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>All Duration ≥/=</span>
                                {renderInputWithValidation(
                                    'mandatoryNotifications', 
                                    'serverTachycardia', 
                                    'duration',
                                    mandatory.serverTachycardia.duration,
                                    (e) => handleInputChange('mandatoryNotifications', 'serverTachycardia', 'duration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>beats</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={mandatory.serverTachycardia.enabled}
                                onChange={(e) => handleCheckboxChange('mandatoryNotifications', 'serverTachycardia', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>

                    {/* Sustained Ventricular Tachycardia */}
                    <CTableRow>
                        <CTableDataCell>Sustained Ventricular Tachycardia</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>≤</span>
                                {renderInputWithValidation(
                                    'mandatoryNotifications', 
                                    'sustainedVentricularTachycardia', 
                                    'rate',
                                    mandatory.sustainedVentricularTachycardia.rate,
                                    (e) => handleInputChange('mandatoryNotifications', 'sustainedVentricularTachycardia', 'rate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>All Duration ≥/=</span>
                                {renderInputWithValidation(
                                    'mandatoryNotifications', 
                                    'sustainedVentricularTachycardia', 
                                    'duration',
                                    mandatory.sustainedVentricularTachycardia.duration,
                                    (e) => handleInputChange('mandatoryNotifications', 'sustainedVentricularTachycardia', 'duration', e.target.value),
                                    { width: '60px' }
                                )}
                                <span>beats</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={mandatory.sustainedVentricularTachycardia.enabled}
                                onChange={(e) => handleCheckboxChange('mandatoryNotifications', 'sustainedVentricularTachycardia', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>

                    {/* AsystoleVentricular Standstill */}
                    <CTableRow>
                        <CTableDataCell>Asystole/Ventricular Standstill(≥/=6 secs)</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>Symptomatic ≥</span>
                                {renderInputWithValidation(
                                    'mandatoryNotifications', 
                                    'asystoleVentricularStandstill', 
                                    'symptomaticRate',
                                    mandatory.asystoleVentricularStandstill.symptomaticRate,
                                    (e) => handleInputChange('mandatoryNotifications', 'asystoleVentricularStandstill', 'symptomaticRate', e.target.value),
                                    { width: '80px' }
                                )}
                                <span>bpm</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                        <div className="d-flex align-items-center gap-2">
                            <span>Symptomatic ≥/=</span>
                            {renderInputWithValidation(
                                'mandatoryNotifications', 
                                'asystoleVentricularStandstill', 
                                'symptomaticDuration',
                                mandatory.asystoleVentricularStandstill.symptomaticDuration,
                                (e) => handleInputChange('mandatoryNotifications', 'asystoleVentricularStandstill', 'symptomaticDuration', e.target.value),
                                { width: '60px' }
                            )}
                            <span>bts</span>
                        </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={mandatory.asystoleVentricularStandstill.enabled}
                                onChange={(e) => handleCheckboxChange('mandatoryNotifications', 'asystoleVentricularStandstill', e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                </CTableBody>
            </CTable>
        );
    };

    return (
        <div>
            {/* Emergent Notification */}
            <CCard className="mb-4 mt-4">
                <CCardHeader>
                    <h6>Emergent Notification</h6>
                </CCardHeader>
                <CCardBody>
                    {renderEmergentNotifications()}
                </CCardBody>
            </CCard>

            {/* Urgent Notification */}
            <CCard className="mb-4">
                <CCardHeader>
                    <h6>Urgent Notification</h6>
                </CCardHeader>
                <CCardBody>
                    {renderUrgentNotifications()}
                </CCardBody>
            </CCard>

            {/* Mandatory Notification */}
            <CCard className="mb-4">
                <CCardHeader>
                    <h6>Mandatory Notification</h6>
                </CCardHeader>
                <CCardBody>
                    {renderMandatoryNotifications()}
                </CCardBody>
            </CCard>

            {/* Action Buttons */}
            <div className="d-flex justify-content-end gap-2">
                <CButton variant="outline" color="secondary" onClick={onBack}>
                    Back
                </CButton>
                <CButton color="primary" onClick={handleSubmit}>
                    Finish
                </CButton>
            </div>
        </div>
    );
};

export default NotificationCriteria;