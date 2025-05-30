import React, { useState, useEffect } from 'react';
import { CModal, CModalHeader, CModalBody } from '@coreui/react-pro';
import PatientForm from './PatientForm';
import NotificationCriteria from './NotificationCriteria';
import { createNewPatient, getPracticeInfo } from '../../../service/physician';
import useToast from 'src/utils/toast.js'

const AddPatientModal = ({ isVisible, onClose, refresh }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const { showToast, renderToasts } = useToast()
    const [practiceInfo, setPracticeInfo] = useState(null);
    const [patientData, setPatientData] = useState({
        // Personal Information
        title: '',
        firstName: '',
        middleName: '',
        lastName: '',
        gender: '',
        dateOfBirth: '',
        emailId: '',
        mobile1: '',
        mobile2: '',
        prefLanguage: '',
        
        // Address
        street1: '',
        street2: '',
        districtCity: '',
        pincode: '',
        state: '',
        country: '',
        
        // Insurance
        insuranceData: [
            {
              name: '',
              policyNumber: '',
              carrierName1: '',
              carrierName2: '',
              groupId1: '',
              groupId2: '',
              expDate: ''
            }
          ],
        complaints: [],
        otherComplaints: [],

        // Diagnosis Information
        medication: '',
        indication: '',
        reasonforTest: '',
        symptoms: '',
        alert: '',
        reportType: '',

        // Practice
        practice: '',
        physician: '',
        physicianAssistant: '',
    });

    const [notificationData, setNotificationData] = useState({
        emergentNotifications: {
            ventricularFibrillation: { enabled: true, rate: 'All Events', duration: 'All Events' },
            rapidVentricularTachycardia: { 
                enabled: true, 
                asymptomaticRate: '190', 
                asymptomaticDuration: '6',
                symptomaticRate: '190',
                symptomaticDuration: '4'
            },
            sustainedVentricularTachycardia: { 
                enabled: true, 
                rate: '150', 
                duration: '30' 
            },
            asystoleVentricularStandstill: { enabled: true, rate: 'All Events', duration: 'All Events' }
        },
        urgentNotifications: {
            bradycardia: { 
                enabled: true, 
                asymptomaticRate: '35', 
                asymptomaticDuration: '30',
                symptomaticRate: '40',
                symptomaticDuration: '15'
            },
            tachycardia: { 
                enabled: true, 
                asymptomaticRate: '190', 
                asymptomaticDuration: '30',
                symptomaticRate: '160',
                symptomaticDuration: '15'
            },
            newOnsetAtrialFibrillation: { enabled: true, rate: '1st Event notify(business hrs only)', duration: '10' },
            atrialFibrillationFlutter: { 
                enabled: true, 
                asymptomaticRate: '140', 
                asymptomaticDuration: '30',
                symptomaticRate: '130',
                symptomaticDuration: '15'
            },
            pauseAsystole: { 
                enabled: true, 
                asymptomaticDuration: '3',
                symptomaticDuration: '3'
            },
            secondDegreeAVB: { enabled: true, rate: 'All Events', duration: 'All Events' },
            thirdDegreeAVB: { enabled: true, rate: 'All Events', duration: 'All Events' },
            failureToSense: { enabled: true, rate: 'All Events', duration: 'All Events' }
        },
        mandatoryNotifications: {
            pause: { 
                enabled: true,
                duration: '8'
            },
            serverTachycardia: { 
                enabled: true, 
                rate: '220', 
                duration: '4' 
            },
            sustainedVentricularTachycardia: { 
                enabled: true, 
                rate: '25', 
                duration: '4' 
            },
            asystoleVentricularStandstill: {
                enabled: true, 
                symptomaticRate: '100', 
                symptomaticDuration: '2', 
            }
        },
    });

    const handlePatientDataChange = (data) => {
        setPatientData(data);
    };

    const handleNotificationDataChange = (data) => {
        setNotificationData(data);
    };

    const handleNext = () => {
        setCurrentStep(2);
    };

    const handleBack = () => {
        setCurrentStep(1);
    };

    const handleCancel = () => {
        // Reset all data
        setPatientData({
            title: '',
            firstName: '',
            middleName: '',
            lastName: '',
            gender: '',
            dateOfBirth: '',
            emailId: '',
            mobile1: '',
            mobile2: '',
            prefLanguage: '',
            street1: '',
            street2: '',
            districtCity: '',
            pincode: '',
            state: '',
            country: '',
            insuranceData: [
                {
                  name: '',
                  policyNumber: '',
                  carrierName1: '',
                  carrierName2: '',
                  groupId1: '',
                  groupId2: '',
                  expDate: ''
                }
              ],
            complaints: [],
            otherComplaints: [],
            medication: '',
            indication: '',
            reasonforTest: '',
            symptoms: '',
            alert: '',
            reportType: '',
            practice: '',
            physician: '',
            physicianAssistant: '',
        });
        setNotificationData({
            emergentNotifications: {
                ventricularFibrillation: { enabled: true, rate: 'All Events', duration: 'All Events' },
                rapidVentricularTachycardia: { 
                    enabled: true, 
                    asymptomaticRate: '190', 
                    asymptomaticDuration: '6',
                    symptomaticRate: '190',
                    symptomaticDuration: '4'
                },
                sustainedVentricularTachycardia: { 
                    enabled: true, 
                    rate: '150', 
                    duration: '30' 
                },
                asystoleVentricularStandstill: { enabled: true, rate: 'All Events', duration: 'All Events' }
            },
            urgentNotifications: {
                bradycardia: { 
                    enabled: true, 
                    asymptomaticRate: '35', 
                    asymptomaticDuration: '30',
                    symptomaticRate: '40',
                    symptomaticDuration: '15'
                },
                tachycardia: { 
                    enabled: true, 
                    asymptomaticRate: '190', 
                    asymptomaticDuration: '30',
                    symptomaticRate: '160',
                    symptomaticDuration: '15'
                },
                newOnsetAtrialFibrillation: { enabled: true, rate: '30', duration: '' },
                atrialFibrillationFlutter: { 
                    enabled: true, 
                    asymptomaticRate: '35', 
                    asymptomaticDuration: '30',
                    symptomaticRate: '40',
                    symptomaticDuration: '15'
                },
                pauseAsystole: { 
                    enabled: true, 
                    asymptomaticDuration: '4',
                    symptomaticDuration: '3'
                },
                secondDegreeAVB: { enabled: true, rate: 'All Events', duration: 'All Events' },
                thirdDegreeAVB: { enabled: true, rate: 'All Events', duration: 'All Events' },
                failureToSense: { enabled: true, rate: 'All Events', duration: 'All Events' }
            },
            mandatoryNotifications: {
                pause: { 
                    enabled: true,
                    duration: '8'
                },
                serverTachycardia: { 
                    enabled: true, 
                    rate: '220', 
                    duration: '4' 
                },
                sustainedVentricularTachycardia: { 
                    enabled: true, 
                    rate: '25', 
                    duration: '4' 
                },
                asystoleVentricularStandstill: {
                    enabled: true, 
                    symptomaticRate: '100', 
                    symptomaticDuration: '25', 
                }
            },
        });
        setCurrentStep(1);
        onClose();
    };

    const transformNotificationData = (notificationData) => {
        const transformRateDuration = (data) => ({
            rate: {
                asymptomatic: parseInt(data.asymptomaticRate, 10) || null,
                symptomatic: parseInt(data.symptomaticRate, 10) || null,
            },
            duration: {
                asymptomatic: parseInt(data.asymptomaticDuration, 10) || null,
                symptomatic: parseInt(data.symptomaticDuration, 10) || null,
            },
        });
    
        return {
            urgentNotification: {
                bradyCardiaAllRhythms: transformRateDuration(notificationData.urgentNotifications.bradycardia),
                tachycardiaAllRhythms: transformRateDuration(notificationData.urgentNotifications.tachycardia),
                newOnsetAtrialFibrillationFlutter: {
                    rate: '1st Event notify(business hrs only',
                    duration: parseInt(notificationData.urgentNotifications.newOnsetAtrialFibrillation.duration, 10) || null,
                },
                atrialFibrillationFlutter: transformRateDuration(notificationData.urgentNotifications.atrialFibrillationFlutter),
                pauseAsystole: {
                    rate: '',
                    duration: transformRateDuration(notificationData.urgentNotifications.pauseAsystole).duration,
                },
                secondDegreeAvbType2Ahb: {
                    rate: notificationData.urgentNotifications.secondDegreeAVB.rate,
                    duration: notificationData.urgentNotifications.secondDegreeAVB.duration,
                },
                thirdDegreeAvbAvd: {
                    rate: notificationData.urgentNotifications.thirdDegreeAVB.rate,
                    duration: notificationData.urgentNotifications.thirdDegreeAVB.duration,
                },
                failureToSenseCapture: {
                    rate: notificationData.urgentNotifications.failureToSense.rate,
                    duration: notificationData.urgentNotifications.failureToSense.duration,
                },
            },
            emergentNotification: {
                ventricularFibrillationTorsadesDePointes: {
                    rate: notificationData.emergentNotifications.ventricularFibrillation.rate,
                    duration: notificationData.emergentNotifications.ventricularFibrillation.duration,
                },
                rapidVentricularTachycardia: transformRateDuration(notificationData.emergentNotifications.rapidVentricularTachycardia),
                sustainedVentricularTachycardia: {
                    rate: parseInt(notificationData.emergentNotifications.sustainedVentricularTachycardia.rate, 10) || null,
                    duration: parseInt(notificationData.emergentNotifications.sustainedVentricularTachycardia.duration, 10) || null,
                },
                ventricularStandstil: {
                    rate: notificationData.emergentNotifications.asystoleVentricularStandstill.rate,
                    duration: notificationData.emergentNotifications.asystoleVentricularStandstill.duration,
                },
            },
            mandatoryNotification: {
                pauseAsystole: {
                    rate: '',
                    duration: parseInt(notificationData.mandatoryNotifications.pause.duration, 10) || null,
                },
                severeTachycardiaAllRhythms: {
                    rate: parseInt(notificationData.mandatoryNotifications.serverTachycardia.rate, 10) || null,
                    duration: parseInt(notificationData.mandatoryNotifications.serverTachycardia.duration, 10) || null,
                },
                severeBradycardia: {
                    rate: parseInt(notificationData.mandatoryNotifications.sustainedVentricularTachycardia.rate, 10) || null,
                    duration: parseInt(notificationData.mandatoryNotifications.sustainedVentricularTachycardia.duration, 10) || null,
                },
                ventricularTachycardia: {
                    rate: {
                        symptomatic: parseInt(notificationData.mandatoryNotifications.asystoleVentricularStandstill.symptomaticRate, 10) || null,
                    },
                    duration: {
                        symptomatic: parseInt(notificationData.mandatoryNotifications.asystoleVentricularStandstill.symptomaticDuration, 10) || null,
                    },
                },
            },
        };
    };
    
    const handleFinish = async () => {
        try {
            // Transform patient data
            const transformedPatientData = {
                title: patientData.title,
                firstname: patientData.firstName,
                lastname: patientData.lastName,
                gender: patientData.gender,
                email: patientData.emailId,
                dob: patientData.dateOfBirth,
                phone: patientData.mobile1,
                address1: patientData.street1,
                address2: patientData.street2,
                city: patientData.districtCity,
                state: patientData.state,
                zipcode: patientData.pincode,
                country: patientData.country,
                physicianAssistantUserId: parseInt(patientData.physicianAssistant, 10), // Convert to integer
                properties: {
                    alternatePhoneno: patientData.mobile2,
                    preferredLanguage: patientData.prefLanguage,
                    height: patientData.height || null, // Add height if available
                    weight: patientData.weight || null, // Add weight if available
                    complaints: patientData.complaints || [],
                    otherComplaints: patientData.otherComplaints || [], 
                    diagnosisInformation: {
                        medication: patientData.medication,
                        indication: patientData.indication,
                        reasonForTest: patientData.reasonforTest,
                        symptoms: patientData.symptoms,
                        alert: patientData.alert,
                        reportType: patientData.reportType,
                        complaints: patientData.complaints || [],
                        otherComplaints: patientData.otherComplaints || [], 
                    },
                    complaints: patientData.complaints || [], // for BE validation
                    otherComplaints: "dumpy", // for BE validation
                    referringPhysician: patientData.referringPhysician || '', // Add referring physician if available
                    notificationCriteria: transformNotificationData(notificationData),
                },
            };
    
            // Add insurance data if available
            const insuranceData = patientData.insuranceData || [];
            transformedPatientData.insuranceData = insuranceData.map((insurance) => ({
                name: insurance.name,
                policyNumber: insurance.policyNumber,
                carrierName1: insurance.carrierName1,
                carrierName2: insurance.carrierName2,
                groupId1: insurance.groupId1,
                groupId2: insurance.groupId2,
                expDate: insurance.expDate,
            }));
    
            // Submit the transformed data
            const response = await createNewPatient(transformedPatientData);
            if (response && response.status === 200) {
                showToast('Patient added successfully!', 'success');
                handleCancel();
                refresh(Date.now())
            }
        } catch (error) {
            console.error('Error submitting patient data:', error);
            alert('An error occurred. Please try again.');
        }
    };

    const getPracticeDetails = async () => {
        try {
            const data = await getPracticeInfo();
            if (data) {
                setPracticeInfo(data)
            }
        } catch (error) {
            console.error('Error fetching practice info:', error);
        }
    }

    useEffect(() => {
        getPracticeDetails()
    }, []);

    return (
        <>
        {renderToasts}
        <CModal 
            visible={isVisible} 
            onClose={handleCancel} 
            alignment="center" 
            size="xl" 
            backdrop="static"
        >
            <CModalHeader className="border-0 pb-0">
                <h5 className="modal-title">
                    {currentStep === 1 ? 'Create New Patient' : 'Notification Criteria'}
                </h5>
            </CModalHeader>
            <div className="mt-3" style={{ borderTop: '1px solid #DEE2E6', margin: 0 }}></div>
            <CModalBody className="pt-0 pb-4 px-4">
                {currentStep === 1 ? (
                    <PatientForm
                        data={patientData}
                        onChange={handlePatientDataChange}
                        onCancel={handleCancel}
                        onNext={handleNext}
                        practiceInfo={practiceInfo}
                    />
                ) : (
                    <NotificationCriteria
                        data={notificationData}
                        onChange={handleNotificationDataChange}
                        onBack={handleBack}
                        onFinish={handleFinish}
                    />
                )}
            </CModalBody>
        </CModal>
        </>
    );
};

export default AddPatientModal;