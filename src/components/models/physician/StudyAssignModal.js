import React, { useState, useEffect } from 'react';
import { 
    CModal, 
    CModalHeader, 
    CModalBody, 
    CModalFooter, 
    CButton, 
    CRow, 
    CCol, 
    CFormLabel, 
    CFormInput,
    CFormFeedback
} from '@coreui/react-pro'
import { BookHeart } from 'lucide-react';
import { assignStudy, getDeviceModelInfo } from '../../../service/physician';
import useToast from 'src/utils/toast.js'
import Select from 'react-select'

const StudyAssignModal = ({ isVisible, onClose, patientData, deviceData, refresh }) => {
    const [formData, setFormData] = useState({
        deviceModel: '',
        deviceId: '',
        studyType: '',
        duration: '',
        durationType: '',
        orientation: ''
    });
    
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [availableDevices, setAvailableDevices] = useState([]);
    const [loadingDevices, setLoadingDevices] = useState(false);
    const { showToast, renderToasts } = useToast()
    const availableModels = deviceData ? deviceData.filter(model => model.isActive) : [];
    
    useEffect(() => {
        const fetchAvailableDevices = async () => {
            if (formData.deviceModel) {
                setLoadingDevices(true);
                try {
                    const response = await getDeviceModelInfo(parseInt(formData.deviceModel));
                    const sortedDevices = (response || []).sort((a, b) => 
                        a.name.localeCompare(b.name)
                    );
                    setAvailableDevices(sortedDevices);
                } catch (error) {
                    console.error('Error fetching device model info:', error);
                    setAvailableDevices([]);
                    showToast('Error fetching available devices', 'error');
                } finally {
                    setLoadingDevices(false);
                }
            } else {
                setAvailableDevices([]);
            }
        };

        fetchAvailableDevices();
        
        if (formData.deviceId) {
            setFormData(prev => ({ ...prev, deviceId: '' }));
        }
    }, [formData.deviceModel]);
    
    const validate = () => {
        const requiredFields = [
            { field: 'deviceModel', message: 'Device model is required' },
            { field: 'deviceId', message: 'Available device is required' },
            { field: 'studyType', message: 'Study type is required' },
            { field: 'duration', message: 'Duration is required' },
            { field: 'orientation', message: 'Orientation is required' }
        ];
        
        const requiredErrors = requiredFields.reduce((errors, { field, message }) => {
            if (!formData[field] || (typeof formData[field] === 'string' && !formData[field].trim())) {
                errors[field] = message;
            }
            return errors;
        }, {});
        
        if (formData.duration && !requiredErrors.duration) {
            const duration = parseInt(formData.duration);
            if (duration < 1) {
                requiredErrors.duration = 'Duration must be at least 1';
            } else if (duration > getDurationMaxValue(formData.durationType)) {
                const maxValue = getDurationMaxValue(formData.durationType);
                requiredErrors.duration = `Duration cannot exceed ${maxValue} ${formData.durationType}`;
            }
        }
        
        return requiredErrors;
    };
    
    const handleBlur = (field) => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };
    
    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };
    
    const resetForm = () => {
        setFormData({
            deviceModel: '',
            deviceId: '',
            studyType: '',
            duration: '',
            durationType: '',
            orientation: ''
        });
        setErrors({});
        setTouched({});
        setIsSubmitting(false);
        setAvailableDevices([]);
        setLoadingDevices(false);
    };
    
    const handleClose = () => {
        resetForm();
        onClose();
    };

    const studyTypeOptions = [
        { label: 'MCT', value: '1' },
        // { label: 'HOLTER', value: '2' },
    ];
      
    const DURATION_TYPE_OPTIONS = [
        { value: 'mins', label: 'Minutes', placeholder: 'Minutes' },
        { value: 'hours', label: 'Hours', placeholder: 'Hours' },
        { value: 'days', label: 'Days', placeholder: 'Days' }
    ];

    const orientationOptions = [
        { label: 'Horizontal', value: '1' },
        { label: 'Vertical', value: '2' },
    ];
    
    const getDurationPlaceholder = (durationType) => {
        const option = DURATION_TYPE_OPTIONS.find(opt => opt.value === durationType);
        return option ? option.placeholder : 'Select duration type first';
    };
    
    const getDurationMaxValue = (durationType) => {
        switch (durationType) {
            case 'mins': return 1440; 
            case 'hours': return 168; 
            case 'days': return 99; 
            default: return 99;
        }
    };
    
    const handleSave = async () => {
        const allTouched = Object.keys(formData).reduce((acc, key) => {
            acc[key] = true;
            return acc;
        }, {});
        setTouched(allTouched);
        const formErrors = validate();
        setErrors(formErrors);
        if (Object.keys(formErrors).length > 0) {
            return;
        }
        setIsSubmitting(true);
        try {
            const selectedModel = deviceData.find(model => model.id.toString() === formData.deviceModel);
            const selectedDevice = availableDevices.find(device => device.id.toString() === formData.deviceId);

            let studyTypeName = '';
            if (formData.studyType === '1') studyTypeName = 'MCT';
            else if (formData.studyType === '2') studyTypeName = 'HOLTER';
            
            let orientationName = '';
            if (formData.orientation === '1') orientationName = 'Horizontal';
            else if (formData.orientation === '2') orientationName = 'Vertical';
    
            const studyData = {
                patientId: patientData.id,
                deviceTypeId: parseInt(formData.deviceModel),
                deviceId: parseInt(formData.deviceId), 
                deviceName: selectedDevice?.name || '',
                studyType: studyTypeName,
                duration: parseInt(formData.duration), 
                durationType: formData.durationType,
                orientation: orientationName
            };
            const response = await assignStudy(studyData);
            if (response) {
                handleClose();
                showToast('Study assigned successfully', 'success')
                refresh(Date.now())
            }
        } catch (error) {
            console.error('Error saving study assignment:', error);
            showToast('Error assigning study', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
        {renderToasts}
        <CModal visible={isVisible} onClose={handleClose} alignment="center">
            <CModalHeader className="border-0">
                <h5 className="modal-title">
                    <BookHeart className='me-2' style={{ color: '#666565'}}/>
                    Assign - Study Config
                </h5>
            </CModalHeader>
            <div style={{ borderTop: '1px solid #dee2e6', margin: 0 }}></div>
            <CModalBody>
                <CRow className="mt-3">
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Patient name / ID<span className="text-danger">*</span>
                        </CFormLabel>
                        <CFormInput
                            value={`${patientData?.name || ''} - ${patientData?.id || ''}`}
                            disabled
                        />
                    </CCol>
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Device Model<span className="text-danger">*</span>
                        </CFormLabel>
                        <Select
                            options={availableModels.map(model => ({
                            value: model.id,
                            label: model.name,
                            }))}
                            isSearchable
                            value={availableModels
                            .map(model => ({
                                value: model.id,
                                label: model.name,
                            }))
                            .find(option => option.value === formData.deviceModel)}
                            onChange={(selectedOption) => {
                                handleInputChange('deviceModel', selectedOption?.value);
                                handleInputChange('deviceId', '');
                            }}
                            onBlur={() => handleBlur('deviceModel')}
                            placeholder="Select Device Model"
                            classNamePrefix="react-select"
                            className={touched.deviceModel && errors.deviceModel ? 'is-invalid' : ''}
                        />
                        {touched.deviceModel && errors.deviceModel && (
                            <div className="invalid-feedback d-block">{errors.deviceModel}</div>
                        )}
                    </CCol>
                </CRow>
                <CRow className="mt-3">
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Available Devices<span className="text-danger">*</span>
                        </CFormLabel>
                        <Select
                            isSearchable
                            isDisabled={!formData.deviceModel || loadingDevices}
                            options={availableDevices.map(device => ({
                            value: String(device.id),
                            label: device.name,
                            }))}
                            value={
                                availableDevices.length > 0 && formData.deviceId
                                    ? availableDevices
                                        .map(device => ({
                                            value: String(device.id),
                                            label: device.name,
                                        }))
                                        .find(option => option.value === String(formData.deviceId))
                                    : null 
                            }
                            onChange={(selectedOption) => handleInputChange('deviceId', selectedOption?.value || '')}
                            onBlur={() => handleBlur('deviceId')}
                            placeholder={loadingDevices ? 'Loading devices...' : 
                                        availableDevices.length === 0 ? 'No devices available' : 'Select Available Devices'}
                            classNamePrefix="react-select"
                            className={touched.deviceId && errors.deviceId ? 'is-invalid' : ''}
                        />
                        {touched.deviceId && errors.deviceId && (
                            <div className="invalid-feedback d-block">{errors.deviceId}</div>
                        )}
                    </CCol>
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Study Type<span className="text-danger">*</span>
                        </CFormLabel>
                        <Select
                            options={studyTypeOptions}
                            value={studyTypeOptions.find(option => option.value === formData.studyType)}
                            onChange={(selectedOption) => handleInputChange('studyType', selectedOption?.value || '')}
                            onBlur={() => handleBlur('studyType')}
                            placeholder="Select Study Type"
                            classNamePrefix="react-select"
                            className={touched.studyType && errors.studyType ? 'is-invalid' : ''}
                        />
                        {touched.studyType && errors.studyType && (
                            <div className="invalid-feedback d-block">{errors.studyType}</div>
                        )}
                    </CCol>
                </CRow>
                <CRow className="mt-3">
                    <CCol md={4}>
                        <CFormLabel className="fw-semibold small">
                            Duration Type <span className="text-danger">*</span>
                        </CFormLabel>
                        <Select
                            options={DURATION_TYPE_OPTIONS}
                            value={DURATION_TYPE_OPTIONS.find(option => option.value === formData.durationType)}
                            onChange={(selectedOption) => {
                                handleInputChange('durationType', selectedOption?.value || '');
                                if (formData.duration) {
                                    handleInputChange('duration', '');
                                }
                            }}
                            onBlur={() => handleBlur('durationType')}
                            placeholder="Select Duration Type"
                            classNamePrefix="react-select"
                            className={touched.durationType && errors.durationType ? 'is-invalid' : ''}
                        />
                        {touched.durationType && errors.durationType && (
                            <div className="invalid-feedback d-block">{errors.durationType}</div>
                        )}
                    </CCol>
                    
                    <CCol md={4}>
                        <CFormLabel className="fw-semibold small">
                            Duration <span className="text-danger">*</span>
                        </CFormLabel>
                        <CFormInput
                            type="number"
                            min={1}
                            max={getDurationMaxValue(formData.durationType)}
                            step={1}
                            placeholder={getDurationPlaceholder(formData.durationType)}
                            value={formData.duration}
                            onChange={(e) => handleInputChange('duration', e.target.value)}
                            onBlur={() => handleBlur('duration')}
                            className={touched.duration && errors.duration ? 'is-invalid' : ''}
                            disabled={!formData.durationType}
                        />
                        {touched.duration && errors.duration && (
                            <CFormFeedback invalid>{errors.duration}</CFormFeedback>
                        )}
                    </CCol>
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Orientation<span className="text-danger">*</span>
                        </CFormLabel>
                        <Select
                            options={orientationOptions}
                            value={orientationOptions.find(option => option.value === formData.orientation)}
                            onChange={(selectedOption) => handleInputChange('orientation', selectedOption?.value || '')}
                            onBlur={() => handleBlur('orientation')}
                            placeholder="Select Orientation"
                            classNamePrefix="react-select"
                            className={touched.orientation && errors.orientation ? 'is-invalid' : ''}
                        />
                        {touched.orientation && errors.orientation && (
                            <div className="invalid-feedback d-block">{errors.orientation}</div>
                        )}
                    </CCol>
                </CRow>
                <CModalFooter className="d-flex justify-content-center gap-2 mt-4">
                    <CButton color="secondary" onClick={handleClose} style={{ width: '40%' }}>
                        Cancel
                    </CButton>
                    <CButton 
                        color="primary" 
                        onClick={handleSave} 
                        style={{ width: '40%' }}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Saving...' : 'Save'}
                    </CButton>
                </CModalFooter>
            </CModalBody>
        </CModal>
        </>
    );
};

export default StudyAssignModal;