import React, { useEffect, useState } from 'react'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormSelect,
} from '@coreui/react-pro'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { getStudyId } from '../../service/technician'

const EcgDatePicker = ({ isVisible, onClose, filteredDate, setSelectedDate, patientId,setStudyId , uploadFile=false}) => {
  const [currentDate, setCurrentDate] = useState(null)
  const [hide, setHide] = useState(false)
  const [patientStudy, setPatientStudy] = useState([]);
  const [selectedStudyId, setSelectedStudyId] = useState(null); 

  useEffect(() => {
    const fetchStudyId = async () => {
      if (currentDate) {
        const res = await getStudyId(patientId, currentDate.toISOString().split('T')[0])
        if (res.status === 200) {
            setPatientStudy(res.data);
            console.log(res.data,"patient study")
          setHide(true)
        } else {
            setPatientStudy([])
        }
      }
    }
    fetchStudyId()
  }, [currentDate, patientId])

  useEffect(() => {
    if (!isVisible) {
      setCurrentDate(null)
      setPatientStudy([])
      setHide(false)
    }
  }, [isVisible])

  if (currentDate && selectedStudyId) {
    setSelectedDate(currentDate); 
    setStudyId(selectedStudyId); 
    onClose(); 
  } 
  const handleSubmit = () => {
    if (currentDate && selectedStudyId) {
      setSelectedDate(currentDate); // Pass the selected date to the parent
      setStudyId(selectedStudyId); // Pass the selected study ID to the parent
      onClose(); // Close the modal
    } 
  };


  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm">
      <CModalHeader>
        <CModalTitle style={{ fontWeight: 600 }}>Date Picker</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
          <Calendar
            onChange={setCurrentDate} // Update only the local state
            value={currentDate}
            minDate={filteredDate ? new Date(filteredDate.startDate) : null}
            maxDate={filteredDate ? new Date(filteredDate.endDate) : null}
          />
        </div>

        <div>
          {hide && (
            <CFormSelect
              aria-label="Default select example"
              onChange={(e) => setSelectedStudyId(e.target.value)}            >
              {patientStudy?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.startDt}
                </option>
              ))}
            </CFormSelect>
          )}
        </div>

      </CModalBody>

      <CModalFooter className="d-flex justify-content-center" style={{ gap: '16px', padding: 8 }}>
        <CButton
          color=""
          style={{ border: '1px solid #98A0B4', width: '40%', padding: '4px 0' }}
          onClick={onClose}
        >
          Cancel
        </CButton>
        <CButton color="primary" style={{ width: '40%', padding: '4px 0' }} onClick={handleSubmit}>
          Submit
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

export default EcgDatePicker
