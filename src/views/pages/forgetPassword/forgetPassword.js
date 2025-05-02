/* eslint-disable react/no-unescaped-entities */
import { CButton, CContainer, CForm, CFormInput, CCol } from '@coreui/react-pro'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import logo from 'src/assets/images/iBeatLogo.svg' // Replace with your logo path
import { sendOtp } from 'src/service/login.js'
import useToast from 'src/utils/toast.js'
import { isValidMobileNumber, isValidEmail } from 'src/utils/verifiers.js'

const ForgotPassword = () => {
  const [contact, setContact] = useState('')
  const { showToast, renderToasts } = useToast()
  const [otpSent, setOtpSent] = useState(false)
  const navigate = useNavigate()

  const validateContact = (value) => {
    if (isValidEmail(value)) {
      return 'email' // Valid email
    } else if (isValidMobileNumber(value)) {
      return 'phone' // Valid phone number
    }
    return false
  }

  const sanitizeContact = (value) => {
    if (!value) return ''
    // Remove '+' and any spaces from the contact number
    return value.replace(/[\s+]/g, '')
  }

  const handleContinue = async (e) => {
    e.preventDefault()
    const sanitizedContact = sanitizeContact(contact) // Sanitize the contact before validation
    const validationType = validateContact(sanitizedContact)

    if (!validationType) {
      showToast('Please enter a valid email or phone number.', 'danger')
      return
    }

    try {
      const response = await sendOtp({ credential: sanitizedContact }) // Send sanitized contact to the API
      if (response.emailOtpSent || response.mobileOtpSent) {
        setOtpSent(true)
        showToast('OTP Sent', 'success')
        // navigate(`/otpVerification?contact=${encodeURIComponent(sanitizedContact)}`); // Navigate to OTP verification page if OTP sent
      } else {
        setOtpSent(false)
        showToast('Failed to send OTP. Please try again later.', 'danger')
      }
    } catch (error) {
      setOtpSent(false)
      showToast('Please enter correct credentials', 'danger')
    }
  }

  const handleVerification = () => {
    const sanitizedContact = sanitizeContact(contact)
    // Navigate to OTP verification page if OTP is sent
    if (otpSent) {
      navigate(`/otpVerification?contact=${encodeURIComponent(sanitizedContact)}`)
    }
  }

  return (
    <CContainer
      fluid
      className="d-flex flex-column align-items-center justify-content-center vh-100"
    >
      {/* Back Button */}
      {renderToasts}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          cursor: 'pointer',
        }}
        onClick={() => navigate(-1)} // Navigate back
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          style={{ width: '24px', height: '24px' }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </div>

      {/* Logo */}
      <img src={logo} alt="iBeat Logo" className="mb-4" height={50} />

      {/* Form Section */}
      <CCol md={4} xs={10} className="text-center">
        <h3 className="mb-2">Forgot Password</h3>
        <p className="text-muted mb-4">
          Enter your email or phone number for verification. We'll send a 6-digit code to your email
          or phone.
        </p>
        <CForm onSubmit={handleContinue}>
          <CFormInput
            type="text"
            placeholder="Enter your email or phone number"
            className={`mb-3`}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            disabled={otpSent} // Disable input if OTP sent or loading
          />
          {!otpSent ? (
            <CButton color="primary" type="submit" className="w-100">
              Send OTP
            </CButton>
          ) : (
            <CButton color="primary" className="w-100" onClick={handleVerification}>
              Continue
            </CButton>
          )}
        </CForm>
      </CCol>
    </CContainer>
  )
}

export default ForgotPassword
