import { cilCheckCircle } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { CButton, CCol, CContainer, CForm, CFormInput, CRow } from '@coreui/react-pro'
import { Eye, EyeOff } from 'lucide-react'
import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

import illustration from 'src/assets/images/iBeat-Login.png'
import logo from 'src/assets/images/iBeatLogo.svg'
// import illustration from 'src/assets/images/iBeat-Ilustration.png';
import { login } from 'src/service/login.js'
import useToast from 'src/utils/toast.js'

const Login = () => {
  const navigate = useNavigate()
  const [passwordVisible, setPasswordVisible] = useState(false) // State for password visibility
  const [password, setPassword] = useState('') // State for password value
  const [username, setUsername] = useState('') // State for email value
  const [isUsernameValid, setIsUsernameValid] = useState(false)
  const [role, setRole] = useState(sessionStorage.getItem('role'))
  const [loading, setLoading] = useState(false)
  const { showToast, renderToasts } = useToast()
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true) // Set loading true before starting login process
    try {
      const data = await login(username, password)
      const { IdToken, user, role } = data

      // Store data in sessionStorage
      sessionStorage.setItem('IdToken', IdToken)
      sessionStorage.setItem('id', user.id)
      sessionStorage.setItem('username', user.username)
      sessionStorage.setItem('role', role)
      sessionStorage.setItem('name', user.name)
      sessionStorage.setItem('practice', user.practice)
      console.log(role)
      // Set role state to trigger navigation
      setRole(role)
      window.location.reload()
    } catch (error) {
      setLoading(false) // Stop loading
      if (error.response?.status === 400) {
        showToast('Invalid Credentials. Please try again.', 'danger')
      } else {
        showToast('An error occurred during login. Please try again.', 'danger')
      }
    }
  }

  const redirectToRolePage = useCallback(() => {
    console.log(role)
    if (role) {
      const roleRedirects = {
        super_admin: '/superAdmin/dashboard',
        device_admin: '/device',
        practice_admin: '/practice/patients',
        technician: '/technician/mct',
        physician: '/physician/patients',
      }
      const role = 'physician'
      const redirectPath = roleRedirects[role] || '/login'
      navigate(redirectPath, { replace: true })
    }
  }, [role, navigate])

  useEffect(() => {
    if (role && !loading) {
      console.log(role)
      redirectToRolePage()
    }
  }, [role, loading, redirectToRolePage]) // Ensure useEffect runs only once after role is set

  // Email validation regex
  const validateUsername = (username) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/ // Basic email format regex
    return regex.test(username)
  }

  const handleUsernameChange = (e) => {
    const inputUsername = e.target.value
    setUsername(inputUsername)
    setIsUsernameValid(validateUsername(inputUsername)) // Set validity based on email input
  }

  return (
    <CContainer fluid className="login-page">
      {renderToasts}
      <CRow className="h-100">
        {/* Left Side - Full Illustration */}
        <CCol md={8} className="login-left">
          <img src={illustration} alt="Illustration" className="illustration-img" />
        </CCol>

        {/* Right Side - Sign In Form */}
        <CCol
          md={4}
          className="login-right d-flex flex-column align-items-center justify-content-center"
        >
          <img src={logo} alt="iBeat Logo" className="login-logo mb-4" height={50} />
          <h3 className="mb-3">Welcome!</h3>
          <p className="text-muted">Sign in to your account</p>
          <CForm className="w-75" onSubmit={handleLogin}>
            <div style={{ position: 'relative', width: '100%' }}>
              <CFormInput
                id="usernameField"
                type="email"
                placeholder="User Name"
                className="mb-3 input-field"
                value={username}
                onChange={handleUsernameChange} // Use the new handler
              />
              {isUsernameValid && (
                <CIcon
                  icon={cilCheckCircle}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'green', // Change color to green for tick
                  }}
                />
              )}
            </div>
            <div style={{ position: 'relative', width: '100%' }}>
              <CFormInput
                type={passwordVisible ? 'text' : 'password'} // Toggle between text and password
                placeholder="Password"
                icon={<EyeOff />} // Icon for password input
                className="mb-3 input-field" // Use input-field class
                id="passwordField"
                value={password}
                onChange={(e) => setPassword(e.target.value)} // Update password state
              />
              <div
                onClick={() => setPasswordVisible((prev) => !prev)} // Toggle visibility state
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)', // Center vertically
                  cursor: 'pointer', // Change cursor to pointer
                  color: 'white',
                }}
              >
                {passwordVisible ? (
                  <EyeOff strokeWidth={1.5} size={20} /> // Change to a lock icon or any other available icon
                ) : (
                  <Eye strokeWidth={1.5} size={20} /> // Change to a lock icon or any other available icon
                )}
              </div>
            </div>
            <CButton color="primary" className="login-button w-100 mt-3" type="submit">
              Login
            </CButton>
            <p
              onClick={() => navigate('/forgetPassword')} // Navigate to Forgot Password page
              style={{
                cursor: 'pointer',
                // textDecoration: 'underline',
                color: '#0058cbca',
                textAlign: 'right',
                marginTop: '10px',
              }}
            >
              Forgot Password?
            </p>
          </CForm>
        </CCol>
      </CRow>
    </CContainer>
  )
}

export default Login
