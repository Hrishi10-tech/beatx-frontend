/* eslint-disable react/no-unescaped-entities */
import React, { useState, useEffect } from 'react'
import { CButton, CContainer, CCol } from '@coreui/react-pro'
import logo from 'src/assets/images/iBeatLogo.svg' // Replace with your logo path
import { useNavigate } from 'react-router-dom'
import { sendOtp, verifyOtp } from 'src/service/login.js' // Add your API services here
import { useSearchParams } from 'react-router-dom'
import useToast from 'src/utils/toast.js'

const OTPVerification = () => {
  const [searchParams] = useSearchParams()
  const contact = searchParams.get('contact') // Retrieve contact from URL
  const [otp, setOtp] = useState(['', '', '', '', '', '']) // State to handle 6-digit OTP input
  const [timer, setTimer] = useState(30) // Timer state for resend OTP
  const [verified, setVerified] = useState(false) // State for OTP verification
  const { showToast, renderToasts } = useToast()
  const navigate = useNavigate()

  // Countdown timer logic
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [timer])

  const handleOtpChange = (value, index) => {
    if (/^\d*$/.test(value)) {
      // Allow only numeric input
      const newOtp = [...otp]
      newOtp[index] = value
      setOtp(newOtp)

      // Focus the next input field automatically
      if (value && index < otp.length - 1) {
        const nextInput = document.getElementById(`otp-${index + 1}`)
        if (nextInput) {
          nextInput.focus()
        }
      }
    }
  }

  const handleResendOtp = async () => {
    setTimer(30) // Reset timer

    try {
      const response = await sendOtp({ credential: contact }) // Call the resend OTP API
      if (response.emailOtpSent || response.mobileOtpSent) {
        showToast('OTP resent successfully!', 'success')
      } else {
        showToast('Failed to resend OTP. Please try again.', 'danger')
      }
    } catch (error) {
      showToast('An error occurred while resending OTP.', 'danger')
    }
  }

  const handleVerify = async () => {
    const enteredOtp = otp.join('')
    if (enteredOtp.length !== 6) {
      showToast('Please enter a valid 6-digit OTP.', 'danger')
      return
    }

    try {
      const response = await verifyOtp({ otp: enteredOtp, credential: contact }) // Call the verify OTP API
      const { IdToken } = response
      // Store data in sessionStorage
      sessionStorage.setItem('IdToken', IdToken)
      if (response.otpVerified) {
        showToast('OTP verified successfully!', 'success')
        setVerified(true) // Set verified state to true
      } else {
        showToast('Invalid OTP. Please try again.', 'danger')
      }
    } catch (error) {
      showToast('An error occurred while verifying OTP.', 'danger')
    }
  }

  const handleContinue = () => {
    navigate('/resetPassword') // Navigate to the reset password page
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

      {/* OTP Section */}
      <CCol md={4} xs={10} className="text-center">
        <h3 className="mb-2">OTP Verification</h3>
        <p className="text-muted mb-4">
          Enter the 6-digit code that you received on your{' '}
          {contact.includes('@') ? 'email' : 'phone'}.
        </p>

        {/* OTP Input Fields */}
        <div className="d-flex justify-content-center mb-3">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              value={digit}
              maxLength={1}
              className="otp-input"
              onChange={(e) => handleOtpChange(e.target.value, index)}
              style={{
                width: '50px',
                height: '50px',
                textAlign: 'center',
                margin: '0 5px',
                fontSize: '18px',
                border: '1px solid #ccc',
                borderRadius: '8px',
              }}
            />
          ))}
        </div>

        {/* Timer and Resend OTP */}
        <p className="text-muted mb-3">
          {timer > 0 ? (
            `00:${timer.toString().padStart(2, '0')}`
          ) : (
            <span>
              Didn't receive OTP?{' '}
              <span
                style={{ color: '#007bff', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={handleResendOtp}
              >
                Resend
              </span>
            </span>
          )}
        </p>

        {/* Verify or Continue Button */}
        {verified ? (
          <CButton color="primary" className="w-100" onClick={handleContinue}>
            Continue
          </CButton>
        ) : (
          <CButton color="primary" className="w-100" onClick={handleVerify}>
            Verify
          </CButton>
        )}
      </CCol>
    </CContainer>
  )
}

export default OTPVerification
