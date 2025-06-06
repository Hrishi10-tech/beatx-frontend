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

const StudyAssignModal = ({ isVisible, onClose, onSave, patientData, deviceData, refresh }) => {
    // Form state
    const [formData, setFormData] = useState({
        deviceModel: '',
        deviceId: '',
        studyType: '',
        duration: '',
        durationType: '',
        orientation: ''
    });
    
    // Validation state
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Derived state
    const [availableDevices, setAvailableDevices] = useState([]);
    const [loadingDevices, setLoadingDevices] = useState(false);
    
    // show toast
    const { showToast, renderToasts } = useToast()
    
    // Filter only active device models for the dropdown
    const availableModels = deviceData ? deviceData.filter(model => model.isActive) : [];
    
    // Update available devices when selected model changes
    useEffect(() => {
        const fetchAvailableDevices = async () => {
            if (formData.deviceModel) {
                setLoadingDevices(true);
                try {
                    const response = await getDeviceModelInfo(parseInt(formData.deviceModel));
                    setAvailableDevices(response || []);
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
        
        // Reset selected device when model changes
        if (formData.deviceId) {
            setFormData(prev => ({ ...prev, deviceId: '' }));
        }
    }, [formData.deviceModel]);
    
    // Form validation
    const validate = () => {
        const newErrors = {};
        
        if (!formData.deviceModel) {
            newErrors.deviceModel = 'Device model is required';
        }
        
        if (!formData.deviceId) {
            newErrors.deviceId = 'Available device is required';
        }
        
        if (!formData.studyType) {
            newErrors.studyType = 'Study type is required';
        }
        
        // if (!formData.duration) {
        //     newErrors.duration = 'Duration is required';
        // } else if (parseInt(formData.duration) < 1 || parseInt(formData.duration) > 99) {
        //     newErrors.duration = 'Duration must be between 1 and 99 days';
        // }
        if (!formData.duration) {
            newErrors.duration = 'Duration is required';
        } else if (parseInt(formData.duration) < 1) {
            newErrors.duration = 'Duration must be at least 1';
        } else if (parseInt(formData.duration) > getDurationMaxValue(formData.durationType)) {
            const maxValue = getDurationMaxValue(formData.durationType);
            newErrors.duration = `Duration cannot exceed ${maxValue} ${formData.durationType}`;
        }
        
        if (!formData.orientation) {
            newErrors.orientation = 'Orientation is required';
        }
        
        return newErrors;
    };
    
    const handleBlur = (field) => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };
    
    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        
        // Clear error when field is edited
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };
    
    // Reset form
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
    
    // Close modal and reset form
    const handleClose = () => {
        resetForm();
        onClose();
    };

    const DURATION_TYPE_OPTIONS = [
        { value: 'mins', label: 'Minutes', placeholder: 'Minutes' },
        { value: 'hours', label: 'Hours', placeholder: 'Hours' },
        { value: 'days', label: 'Days', placeholder: 'Days' }
    ];
    
    // Helper function to get placeholder text based on duration type
    const getDurationPlaceholder = (durationType) => {
        const option = DURATION_TYPE_OPTIONS.find(opt => opt.value === durationType);
        return option ? option.placeholder : 'Select duration type first';
    };
    
    // Helper function to get max value based on duration type
    const getDurationMaxValue = (durationType) => {
        switch (durationType) {
            case 'mins': return 1440; // 24 hours in minutes
            case 'hours': return 168; // 7 days in hours
            case 'days': return 99; // 99 days
            default: return 99;
        }
    };
    
    // Handle form submission
    const handleSave = async () => {
        // Set all fields as touched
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
            // Find selected model name and device name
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
                deviceName: selectedDevice?.name || '', // Changed from serialNumber to name
                studyType: studyTypeName,
                duration: formData.duration.toString(),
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
                        <select 
                            className={`form-select ${touched.deviceModel && errors.deviceModel ? 'is-invalid' : ''}`}
                            value={formData.deviceModel}
                            onChange={(e) => handleInputChange('deviceModel', e.target.value)}
                            onBlur={() => handleBlur('deviceModel')}
                        >
                            <option value="" disabled>Select Model</option>
                            {availableModels.map(model => (
                                <option key={model.id} value={model.id}>
                                    {model.name}
                                </option>
                            ))}
                        </select>
                        {touched.deviceModel && errors.deviceModel && (
                            <CFormFeedback invalid>{errors.deviceModel}</CFormFeedback>
                        )}
                    </CCol>
                </CRow>
                <CRow className="mt-3">
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Available Devices<span className="text-danger">*</span>
                        </CFormLabel>
                        <select 
                            className={`form-select ${touched.deviceId && errors.deviceId ? 'is-invalid' : ''}`}
                            value={formData.deviceId}
                            onChange={(e) => handleInputChange('deviceId', e.target.value)}
                            onBlur={() => handleBlur('deviceId')}
                            disabled={!formData.deviceModel || loadingDevices}
                        >
                            <option value="" disabled>
                                {loadingDevices ? 'Loading devices...' : 'Select Available Devices'}
                            </option>
                            {availableDevices.map(device => (
                                <option key={device.id} value={device.id}>
                                    {device.name}
                                </option>
                            ))}
                        </select>
                        {touched.deviceId && errors.deviceId && (
                            <CFormFeedback invalid>{errors.deviceId}</CFormFeedback>
                        )}
                    </CCol>
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Study Type<span className="text-danger">*</span>
                        </CFormLabel>
                        <select 
                            className={`form-select ${touched.studyType && errors.studyType ? 'is-invalid' : ''}`}
                            value={formData.studyType}
                            onChange={(e) => handleInputChange('studyType', e.target.value)}
                            onBlur={() => handleBlur('studyType')}
                        >
                            <option value="" disabled>Select Study Type</option>
                            <option value="1">MCT</option>
                            <option value="2">HOLTER</option>
                        </select>
                        {touched.studyType && errors.studyType && (
                            <CFormFeedback invalid>{errors.studyType}</CFormFeedback>
                        )}
                    </CCol>
                </CRow>
                <CRow className="mt-3">
                    {/* <CCol>
                        <CFormLabel className="fw-semibold small">
                            Duration <span className="text-danger">*</span>
                        </CFormLabel>
                        <CFormInput
                            type="number"
                            min={1}
                            max={99}
                            step={1}
                            placeholder="Days"
                            value={formData.duration}
                            onChange={(e) => handleInputChange('duration', e.target.value)}
                            onBlur={() => handleBlur('duration')}
                            className={touched.duration && errors.duration ? 'is-invalid' : ''}
                        />
                        {touched.duration && errors.duration && (
                            <CFormFeedback invalid>{errors.duration}</CFormFeedback>
                        )}
                    </CCol> */}
                    <CCol md={4}>
        <CFormLabel className="fw-semibold small">
            Duration Type <span className="text-danger">*</span>
        </CFormLabel>
        <select 
            className={`form-select ${touched.durationType && errors.durationType ? 'is-invalid' : ''}`}
            value={formData.durationType}
            onChange={(e) => {
                handleInputChange('durationType', e.target.value);
                // Reset duration when duration type changes
                if (formData.duration) {
                    handleInputChange('duration', '');
                }
            }}
            onBlur={() => handleBlur('durationType')}
        >
            <option value="" disabled>Select Duration Type</option>
            {DURATION_TYPE_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
        {touched.durationType && errors.durationType && (
            <CFormFeedback invalid>{errors.durationType}</CFormFeedback>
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
            disabled={!formData.durationType} // Disable until duration type is selected
        />
        {touched.duration && errors.duration && (
            <CFormFeedback invalid>{errors.duration}</CFormFeedback>
        )}
    </CCol>
                    <CCol>
                        <CFormLabel className="fw-semibold small">
                            Orientation<span className="text-danger">*</span>
                        </CFormLabel>
                        <select 
                            className={`form-select ${touched.orientation && errors.orientation ? 'is-invalid' : ''}`}
                            value={formData.orientation}
                            onChange={(e) => handleInputChange('orientation', e.target.value)}
                            onBlur={() => handleBlur('orientation')}
                        >
                            <option value="" disabled>Select Orientation</option>
                            <option value="1">Horizontal</option>
                            <option value="2">Vertical</option>
                            {/* <option value="3">Finger</option> */}
                        </select>
                        {touched.orientation && errors.orientation && (
                            <CFormFeedback invalid>{errors.orientation}</CFormFeedback>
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