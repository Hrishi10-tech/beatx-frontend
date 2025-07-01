import React, { useState } from 'react'
import { CButton, CCol, CFormLabel, CFormSelect, CModal, CModalBody, CModalFooter, CModalHeader, CRow } from "@coreui/react-pro"
import useToast from 'src/utils/toast.js'
import { Download } from 'lucide-react'
import { downloadEcgData } from '../../../service/technician'

const EcgFileDownloadModal = ({ isVisible, onClose, patientItem }) => {
  const [formData, setFormData] = useState({
    dataType: '',
    dataFormat: '',
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loading, setLoading] = useState(false)
  const { showToast, renderToasts } = useToast()

  const dataTypeOptions = ['Raw', 'De-noised']
  const dataFormatOptions = ['CSV', 'EDF', 'Txt']

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.dataType) newErrors.dataType = 'Please select a data type.'
    if (!formData.dataFormat) newErrors.dataFormat = 'Please select a data format.'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    setLoading(true)
    try {
        const reportData = {
            patientId: patientItem.id,
            studyId: patientItem.studyId,
            dataType: formData.dataType,
            dataFormat: formData.dataFormat,
        }
        // await new Promise((resolve) => setTimeout(resolve, 5000));
        const preSignedResponse = await downloadEcgData({ reportData })
        const preSignedUrl = preSignedResponse.data.url

        if (!preSignedUrl) {
            showToast('Patient study not found for downloading report.', 'danger')
            handleModalClose()
            return
        }
        const link = document.createElement('a')
        link.href = preSignedUrl
        link.download = `ecg-${formData.dataType}-${formData.dataFormat}.${formData.dataFormat.toLowerCase()}`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        showToast('ECG file downloaded successfully', 'success')
        handleClose() 
    } catch (error) {
      console.error('Error downloading file:', error)
      showToast('Error downloading ECG file', 'danger')
      handleModalClose()
    } finally {
      setIsSubmitting(false)
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFormData({ dataType: '', dataFormat: '' })
    setErrors({})
    setIsSubmitting(false)
    setLoading(false)
    onClose()
  }

  const handleModalClose = () => {
    if (!loading && !isSubmitting) {
      handleClose()
    }
  }

  return (
    <>
      {renderToasts}
      <CModal 
        visible={isVisible} 
        onClose={handleModalClose}
        alignment="center" 
        size="sm"
        backdrop="static"
      >
        <CModalHeader closeButton={!loading}>
          <Download className="me-2" size={20} /> Download Options
        </CModalHeader>

        {loading ? (
          <CModalBody 
            className="d-flex justify-content-center align-items-center flex-column" 
            style={{ minHeight: '250px' }}
          >
            <div className="botao loading justify-content-center align-items-center">
              <svg
                className="mysvg"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                height="24px"
                width="24px"
                style={{ animation: 'spin 1s linear infinite' }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  stroke="#f1f1f1"
                  d="M6 21H18M12 3V17M12 17L17 12M12 17L7 12"
                />
              </svg>
            </div>
            <div className="mt-3 text-center">
              <p className="mb-1 fw-semibold text-primary">Downloading file...</p>
              <p className="text-muted small">Please don't refresh this page or close this window.</p>
            </div>
          </CModalBody>
        ) : (
          <CModalBody className="d-flex flex-column" style={{ minHeight: '250px' }}>
            <CRow className="mb-3">
              <CCol md={12}>
                <CFormLabel className="small text-muted">
                  Data Type <span className="text-danger">*</span>
                </CFormLabel>
                <CFormSelect
                  value={formData.dataType}
                  onChange={(e) => handleChange('dataType', e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Select Type</option>
                  {dataTypeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </CFormSelect>
                {errors.dataType && <div className="text-danger small mt-1">{errors.dataType}</div>}
              </CCol>
            </CRow>

            <CRow className="mb-4">
              <CCol md={12}>
                <CFormLabel className="small text-muted">
                  Data Format <span className="text-danger">*</span>
                </CFormLabel>
                <CFormSelect
                  value={formData.dataFormat}
                  onChange={(e) => handleChange('dataFormat', e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Select Format</option>
                  {dataFormatOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </CFormSelect>
                {errors.dataFormat && (
                  <div className="text-danger small mt-1">{errors.dataFormat}</div>
                )}
              </CCol>
            </CRow>

            <CRow>
              <CCol md={12}>
                <CButton
                  color="primary"
                  onClick={handleSave}
                  className="w-100"
                  disabled={isSubmitting || loading}
                >
                  {isSubmitting ? 'Downloading...' : 'Download'}
                </CButton>
              </CCol>
            </CRow>
          </CModalBody>
        )}
      </CModal>
    </>
  )
}

export default EcgFileDownloadModal;