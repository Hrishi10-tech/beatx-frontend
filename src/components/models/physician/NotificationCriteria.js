import React, { useState, useEffect } from 'react';
import {
    CFormInput,
    CFormCheck,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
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

    const renderInputWithValidation = (section, event, field, value, onChange, style = {}) => {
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
        
        const emergentRows = [
            {
                id: 'ventricularFibrillation',
                event: 'Ventricular Fibrillation/Torsades de Points',
                rate: 'All Events',
                duration: 'All Events',
                type: 'simple'
            },
            {
                id: 'rapidVentricularTachycardia',
                event: 'Rapid Ventricular Tachycardia',
                type: 'dual',
                asymptomatic: {
                    rateLabel: 'Asymptomatic ≥/=',
                    rateField: 'asymptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Asymptomatic ≥',
                    durationField: 'asymptomaticDuration',
                    durationUnit: 'bts'
                },
                symptomatic: {
                    rateLabel: 'Symptomatic ≥/=',
                    rateField: 'symptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Symptomatic ≥/=',
                    durationField: 'symptomaticDuration',
                    durationUnit: 'bts'
                }
            },
            {
                id: 'sustainedVentricularTachycardia',
                event: 'Sustained Ventricular Tachycardia',
                type: 'simple',
                rateLabel: '≥',
                rateField: 'rate',
                rateUnit: 'bpm',
                durationLabel: '≥',
                durationField: 'duration',
                durationUnit: 'secs'
            },
            {
                id: 'asystoleVentricularStandstill',
                event: 'Asystole/Ventricular Standstill (≥/= 6 secs)',
                rate: 'All Events',
                duration: 'All Events',
                type: 'simple'
            }
        ];
    
        const renderRow = (row) => {
            if (row.type === 'simple') {
                return (
                    <CTableRow key={row.id}>
                        <CTableDataCell>{row.event}</CTableDataCell>
                        <CTableDataCell>
                            {row.rate || (
                                <div className="d-flex align-items-center gap-2">
                                    <span>{row.rateLabel}</span>
                                    {renderInputWithValidation(
                                        'emergentNotifications',
                                        row.id,
                                        row.rateField,
                                        emergent[row.id][row.rateField],
                                        (e) => handleInputChange('emergentNotifications', row.id, row.rateField, e.target.value),
                                        { width: '80px' }
                                    )}
                                    <span>{row.rateUnit}</span>
                                </div>
                            )}
                        </CTableDataCell>
                        <CTableDataCell>
                            {row.duration || (
                                <div className="d-flex align-items-center gap-2">
                                    <span>{row.durationLabel}</span>
                                    {renderInputWithValidation(
                                        'emergentNotifications',
                                        row.id,
                                        row.durationField,
                                        emergent[row.id][row.durationField],
                                        (e) => handleInputChange('emergentNotifications', row.id, row.durationField, e.target.value),
                                        { width: '60px' }
                                    )}
                                    <span>{row.durationUnit}</span>
                                </div>
                            )}
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={emergent[row.id].enabled}
                                onChange={(e) => handleCheckboxChange('emergentNotifications', row.id, e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                );
            } else if (row.type === 'dual') {
                return [
                    <CTableRow key={`${row.id}-asymptomatic`}>
                        <CTableDataCell rowSpan={2}>{row.event}</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.asymptomatic.rateLabel}</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    row.id,
                                    row.asymptomatic.rateField,
                                    emergent[row.id][row.asymptomatic.rateField],
                                    (e) => handleInputChange('emergentNotifications', row.id, row.asymptomatic.rateField, e.target.value),
                                    { width: '80px' }
                                )}
                                <span>{row.asymptomatic.rateUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.asymptomatic.durationLabel}</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    row.id,
                                    row.asymptomatic.durationField,
                                    emergent[row.id][row.asymptomatic.durationField],
                                    (e) => handleInputChange('emergentNotifications', row.id, row.asymptomatic.durationField, e.target.value),
                                    { width: '60px' }
                                )}
                                <span>{row.asymptomatic.durationUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={emergent[row.id].enabled}
                                onChange={(e) => handleCheckboxChange('emergentNotifications', row.id, e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>,
                    <CTableRow key={`${row.id}-symptomatic`}>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.symptomatic.rateLabel}</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    row.id,
                                    row.symptomatic.rateField,
                                    emergent[row.id][row.symptomatic.rateField],
                                    (e) => handleInputChange('emergentNotifications', row.id, row.symptomatic.rateField, e.target.value),
                                    { width: '80px' }
                                )}
                                <span>{row.symptomatic.rateUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.symptomatic.durationLabel}</span>
                                {renderInputWithValidation(
                                    'emergentNotifications',
                                    row.id,
                                    row.symptomatic.durationField,
                                    emergent[row.id][row.symptomatic.durationField],
                                    (e) => handleInputChange('emergentNotifications', row.id, row.symptomatic.durationField, e.target.value),
                                    { width: '60px' }
                                )}
                                <span>{row.symptomatic.durationUnit}</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>
                ];
            }
        };
    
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
                    {emergentRows.map(row => renderRow(row))}
                </CTableBody>
            </CTable>
        );
    };
    
    const renderUrgentNotifications = () => {
        const urgent = formData.urgentNotifications;
        
        const urgentRows = [
            {
                id: 'bradycardia',
                event: 'Bradycardia (all rhythms)',
                type: 'dual',
                asymptomatic: {
                    rateLabel: 'Asymptomatic ≥/=',
                    rateField: 'asymptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Asymptomatic ≥',
                    durationField: 'asymptomaticDuration',
                    durationUnit: 'secs'
                },
                symptomatic: {
                    rateLabel: 'Symptomatic ≥/=',
                    rateField: 'symptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Symptomatic ≥',
                    durationField: 'symptomaticDuration',
                    durationUnit: 'secs'
                }
            },
            {
                id: 'tachycardia',
                event: 'Tachycardia (all rhythms)',
                type: 'dual',
                asymptomatic: {
                    rateLabel: 'Asymptomatic ≥/=',
                    rateField: 'asymptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Asymptomatic ≥',
                    durationField: 'asymptomaticDuration',
                    durationUnit: 'secs'
                },
                symptomatic: {
                    rateLabel: 'Symptomatic ≥/=',
                    rateField: 'symptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Symptomatic ≥',
                    durationField: 'symptomaticDuration',
                    durationUnit: 'secs'
                }
            },
            {
                id: 'newOnsetAtrialFibrillation',
                event: 'New Onset Atrial Fibrillation/flutter',
                type: 'special',
                rate: (row) => urgent[row.id].rate,
                durationLabel: '≥/=',
                durationField: 'duration',
                durationUnit: 'secs'
            },
            {
                id: 'atrialFibrillationFlutter',
                event: 'Atrial Fibrillation/Flutter',
                type: 'dual',
                asymptomatic: {
                    rateLabel: 'Asymptomatic ≥/=',
                    rateField: 'asymptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Asymptomatic ≥/=',
                    durationField: 'asymptomaticDuration',
                    durationUnit: 'secs'
                },
                symptomatic: {
                    rateLabel: 'Symptomatic ≥/=',
                    rateField: 'symptomaticRate',
                    rateUnit: 'bpm',
                    durationLabel: 'Symptomatic ≥',
                    durationField: 'symptomaticDuration',
                    durationUnit: 'secs'
                }
            },
            {
                id: 'pauseAsystole',
                event: 'Pause/Asystole',
                type: 'pause',
                asymptomatic: {
                    rateLabel: '-',
                    durationLabel: 'Asymptomatic ≥/=',
                    durationField: 'asymptomaticDuration',
                    durationUnit: 'secs'
                },
                symptomatic: {
                    rateLabel: '-',
                    durationLabel: 'Symptomatic ≥',
                    durationField: 'symptomaticDuration',
                    durationUnit: 'secs'
                }
            },
            {
                id: 'secondDegreeAVB',
                event: '2ND DEGREE AVB, TYPE II/AHB',
                rate: 'All Events',
                duration: 'All Events',
                type: 'simple'
            },
            {
                id: 'thirdDegreeAVB',
                event: '3rd Degree AVB/AVD',
                rate: 'All Events',
                duration: 'All Events',
                type: 'simple'
            },
            {
                id: 'failureToSense',
                event: 'Failure to sense/capture',
                rate: 'All Events',
                duration: 'All Events',
                type: 'simple'
            }
        ];
    
        const renderRow = (row) => {
            if (row.type === 'simple') {
                return (
                    <CTableRow key={row.id}>
                        <CTableDataCell>{row.event}</CTableDataCell>
                        <CTableDataCell>{row.rate}</CTableDataCell>
                        <CTableDataCell>{row.duration}</CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={urgent[row.id].enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', row.id, e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                );
            } else if (row.type === 'special') {
                return (
                    <CTableRow key={row.id}>
                        <CTableDataCell>{row.event}</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{typeof row.rate === 'function' ? row.rate(row) : row.rate}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.durationLabel}</span>
                                {renderInputWithValidation(
                                    'urgentNotifications',
                                    row.id,
                                    row.durationField,
                                    urgent[row.id][row.durationField],
                                    (e) => handleInputChange('urgentNotifications', row.id, row.durationField, e.target.value),
                                    { width: '60px' }
                                )}
                                <span>{row.durationUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <CFormCheck
                                checked={urgent[row.id].enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', row.id, e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>
                );
            } else if (row.type === 'dual') {
                return [
                    <CTableRow key={`${row.id}-asymptomatic`}>
                        <CTableDataCell rowSpan={2}>{row.event}</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.asymptomatic.rateLabel}</span>
                                {renderInputWithValidation(
                                    'urgentNotifications',
                                    row.id,
                                    row.asymptomatic.rateField,
                                    urgent[row.id][row.asymptomatic.rateField],
                                    (e) => handleInputChange('urgentNotifications', row.id, row.asymptomatic.rateField, e.target.value),
                                    { width: row.asymptomatic.rateUnit === 'bpm' ? '80px' : '60px' }
                                )}
                                <span>{row.asymptomatic.rateUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.asymptomatic.durationLabel}</span>
                                {renderInputWithValidation(
                                    'urgentNotifications',
                                    row.id,
                                    row.asymptomatic.durationField,
                                    urgent[row.id][row.asymptomatic.durationField],
                                    (e) => handleInputChange('urgentNotifications', row.id, row.asymptomatic.durationField, e.target.value),
                                    { width: '60px' }
                                )}
                                <span>{row.asymptomatic.durationUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={urgent[row.id].enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', row.id, e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>,
                    <CTableRow key={`${row.id}-symptomatic`}>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.symptomatic.rateLabel}</span>
                                {renderInputWithValidation(
                                    'urgentNotifications',
                                    row.id,
                                    row.symptomatic.rateField,
                                    urgent[row.id][row.symptomatic.rateField],
                                    (e) => handleInputChange('urgentNotifications', row.id, row.symptomatic.rateField, e.target.value),
                                    { width: row.symptomatic.rateUnit === 'bpm' ? '80px' : '60px' }
                                )}
                                <span>{row.symptomatic.rateUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.symptomatic.durationLabel}</span>
                                {renderInputWithValidation(
                                    'urgentNotifications',
                                    row.id,
                                    row.symptomatic.durationField,
                                    urgent[row.id][row.symptomatic.durationField],
                                    (e) => handleInputChange('urgentNotifications', row.id, row.symptomatic.durationField, e.target.value),
                                    { width: '60px' }
                                )}
                                <span>{row.symptomatic.durationUnit}</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>
                ];
            } else if (row.type === 'pause') {
                return [
                    <CTableRow key={`${row.id}-asymptomatic`}>
                        <CTableDataCell rowSpan={2}>{row.event}</CTableDataCell>
                        <CTableDataCell>{row.asymptomatic.rateLabel}</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.asymptomatic.durationLabel}</span>
                                {renderInputWithValidation(
                                    'urgentNotifications',
                                    row.id,
                                    row.asymptomatic.durationField,
                                    urgent[row.id][row.asymptomatic.durationField],
                                    (e) => handleInputChange('urgentNotifications', row.id, row.asymptomatic.durationField, e.target.value),
                                    { width: '60px' }
                                )}
                                <span>{row.asymptomatic.durationUnit}</span>
                            </div>
                        </CTableDataCell>
                        <CTableDataCell rowSpan={2}>
                            <CFormCheck
                                checked={urgent[row.id].enabled}
                                onChange={(e) => handleCheckboxChange('urgentNotifications', row.id, e.target.checked)}
                            />
                        </CTableDataCell>
                    </CTableRow>,
                    <CTableRow key={`${row.id}-symptomatic`}>
                        <CTableDataCell>{row.symptomatic.rateLabel}</CTableDataCell>
                        <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.symptomatic.durationLabel}</span>
                                {renderInputWithValidation(
                                    'urgentNotifications',
                                    row.id,
                                    row.symptomatic.durationField,
                                    urgent[row.id][row.symptomatic.durationField],
                                    (e) => handleInputChange('urgentNotifications', row.id, row.symptomatic.durationField, e.target.value),
                                    { width: '60px' }
                                )}
                                <span>{row.symptomatic.durationUnit}</span>
                            </div>
                        </CTableDataCell>
                    </CTableRow>
                ];
            }
        };
    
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
                    {urgentRows.map(row => renderRow(row))}
                </CTableBody>
            </CTable>
        );
    };
    
    const renderMandatoryNotifications = () => {
        const mandatory = formData.mandatoryNotifications;
        
        const mandatoryRows = [
            {
                id: 'pause',
                event: 'Pause',
                rate: '-',
                type: 'simple',
                durationLabel: 'All Duration ≥/=',
                durationField: 'duration',
                durationUnit: 'secs'
            },
            {
                id: 'serverTachycardia',
                event: 'Server Tachycardia(All rhythms)',
                type: 'simple',
                rateLabel: '≥/=',
                rateField: 'rate',
                rateUnit: 'bpm',
                durationLabel: 'All Duration ≥/=',
                durationField: 'duration',
                durationUnit: 'beats'
            },
            {
                id: 'sustainedVentricularTachycardia',
                event: 'Sustained Ventricular Tachycardia',
                type: 'simple',
                rateLabel: '≤',
                rateField: 'rate',
                rateUnit: 'bpm',
                durationLabel: 'All Duration ≥/=',
                durationField: 'duration',
                durationUnit: 'beats'
            },
            {
                id: 'asystoleVentricularStandstill',
                event: 'Asystole/Ventricular Standstill(≥/=6 secs)',
                type: 'simple',
                rateLabel: 'Symptomatic ≥',
                rateField: 'symptomaticRate',
                rateUnit: 'bpm',
                durationLabel: 'Symptomatic ≥/=',
                durationField: 'symptomaticDuration',
                durationUnit: 'bts'
            }
        ];
    
        const renderRow = (row) => {
            return (
                <CTableRow key={row.id}>
                    <CTableDataCell>{row.event}</CTableDataCell>
                    <CTableDataCell>
                        {row.rate || (
                            <div className="d-flex align-items-center gap-2">
                                <span>{row.rateLabel}</span>
                                {renderInputWithValidation(
                                    'mandatoryNotifications',
                                    row.id,
                                    row.rateField,
                                    mandatory[row.id][row.rateField],
                                    (e) => handleInputChange('mandatoryNotifications', row.id, row.rateField, e.target.value),
                                    { width: '80px' }
                                )}
                                <span>{row.rateUnit}</span>
                            </div>
                        )}
                    </CTableDataCell>
                    <CTableDataCell>
                        <div className="d-flex align-items-center gap-2">
                            <span>{row.durationLabel}</span>
                            {renderInputWithValidation(
                                'mandatoryNotifications',
                                row.id,
                                row.durationField,
                                mandatory[row.id][row.durationField],
                                (e) => handleInputChange('mandatoryNotifications', row.id, row.durationField, e.target.value),
                                { width: '60px' }
                            )}
                            <span>{row.durationUnit}</span>
                        </div>
                    </CTableDataCell>
                    <CTableDataCell>
                        <CFormCheck
                            checked={mandatory[row.id].enabled}
                            onChange={(e) => handleCheckboxChange('mandatoryNotifications', row.id, e.target.checked)}
                        />
                    </CTableDataCell>
                </CTableRow>
            );
        };
    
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
                    {mandatoryRows.map(row => renderRow(row))}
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