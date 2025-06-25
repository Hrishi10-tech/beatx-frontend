import { cilCheckCircle } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { CButton, CCol, CContainer, CForm, CFormInput, CRow } from '@coreui/react-pro'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { isValidEmail } from '../../../utils/verifiers'
import illustration from 'src/assets/images/iBeat-Login.png'
import logo from 'src/assets/images/iBeatLogo.svg'
import { login } from 'src/service/login.js'
import useToast from 'src/utils/toast.js'

const Login = () => {
  const navigate = useNavigate()
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [isUsernameValid, setIsUsernameValid] = useState(false)
  const [loading, setLoading] = useState(false)
  const { showToast, renderToasts } = useToast()

  const getRedirectPath = (role) => {
    const roleRedirects = {
      super_admin: '/superAdmin/dashboard',
      device_admin: '/device',
      practice_admin: '/practice/patients',
      technician: '/technician/mct',
      physician: '/physician/patients',
    }
    const path = roleRedirects[role] || '/login'
    return path
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (!username || !password) {
        showToast('Enter Valid Details', 'danger')
        return
      }
      if (username && password) {
        const data = await login(username, password)
        const { status, user, role } = data
        const oldUser = localStorage.getItem('currentUser')
        const newUser = user.username
        // Store data in localStorage
        sessionStorage.setItem('isLoggedIn', status)
        localStorage.setItem('id', user.id)
        sessionStorage.setItem('username', user.username) // tab-specific
        localStorage.setItem('currentUser', user.username) // shared across tabs
        localStorage.setItem('role', role)
        localStorage.setItem('name', newUser)
        localStorage.setItem('practice', user.practice)
        window.dispatchEvent(new Event('authChanged'))
        if (oldUser && oldUser !== newUser) {
          localStorage.setItem(
            'logoutReason',
            'You have been logged out because another user logged in.',
          )
        }
        // Directly navigate after successful login and session storage update
        const redirectPath = getRedirectPath(role)
        navigate(redirectPath, { replace: true })
      }
    } catch (error) {
      setLoading(false)
      console.error('Login error:', error)
      if (error.response?.status === 400) {
        showToast(error.response?.data.message, 'danger')
      } else {
        showToast('An error occurred during login. Please try again.', 'danger')
      }
    } finally {
      setLoading(false) // Ensure loading is always set to false
    }
  }

  const handleUsernameChange = (e) => {
    const inputUsername = e.target.value
    setUsername(inputUsername)
    setIsUsernameValid(isValidEmail(inputUsername))
  }

  return (
    <CContainer fluid className="login-page">
      {renderToasts}
      <CRow className="h-100">
        <CCol md={8} className="login-left">
          <img src={illustration} alt="Illustration" className="illustration-img" />
        </CCol>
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
                onChange={handleUsernameChange}
              />
              {isUsernameValid && (
                <CIcon
                  icon={cilCheckCircle}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'green',
                  }}
                />
              )}
            </div>
            <div style={{ position: 'relative', width: '100%' }}>
              <CFormInput
                type={passwordVisible ? 'text' : 'password'}
                placeholder="Password"
                className="mb-3 input-field"
                id="passwordField"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div
                onClick={() => setPasswordVisible((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  cursor: 'pointer',
                  color: 'white',
                }}
              >
                {passwordVisible ? (
                  <EyeOff strokeWidth={1.5} size={20} />
                ) : (
                  <Eye strokeWidth={1.5} size={20} />
                )}
              </div>
            </div>
            <CButton
              color="primary"
              className="login-button w-100 mt-3"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </CButton>
            <p
              onClick={() => navigate('/forgetPassword')}
              style={{
                cursor: 'pointer',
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
