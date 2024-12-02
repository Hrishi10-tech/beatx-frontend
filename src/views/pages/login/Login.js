import React, { useState } from 'react'; 
import { CButton, CCol, CContainer, CForm, CFormInput, CRow } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react'
import { cilLockLocked,cilLockUnlocked,cilCheckCircle} from '@coreui/icons'
import logo from 'src/assets/images/iBeatLogo.svg';
import illustration from 'src/assets/images/iBeat-Ilustration.png';
import {login} from 'src/service/login.js'
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import {ToastNotification} from 'src/views/notifications/toasts/Toasts.js'

const Login = () => {
  const navigate = useNavigate();
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false); // State for password visibility
  const [password, setPassword] = useState(''); // State for password value
  const [username, setUsername] = useState(''); // State for email value
  const [isUsernameValid, setIsUsernameValid] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault(); // Prevent the default form submission behavior
    try {
      const data = await login(username, password);
      // Store user information in localStorage
      const { IdToken, user, role } = data;
      localStorage.setItem('IdToken', IdToken);
      localStorage.setItem('id', user.id);
      localStorage.setItem('username', user.username);
      localStorage.setItem('role', role);
      window.dispatchEvent(new Event('roleChanged'))


      // Navigate based on role
      const roleRedirects = {
        super_admin: '/superAdmin/userAccount',
        device_admin: '/device',
        practice_admin: '/practice/patients',
        technician: '/technician/mct',
    }
   
    const redirectPath = roleRedirects[role]||'/login';

    navigate(redirectPath)
    } catch (error) {
      if (error.response?.status === 400) {
        setToastMessage('Invalid Credentails. Please try again.');
        setToastVisible(true);
      } else {
        setToastMessage('An error occurred during login. Please try again.');
        setToastVisible(true);
      }
    }
  };
    // Email validation regex
    const validateUsername = (username) => {
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format regex
      return regex.test(username);
    };
  
    const handleUsernameChange = (e) => {
      const inputUsername = e.target.value;
      setUsername(inputUsername);
      setIsUsernameValid(validateUsername(inputUsername)); // Set validity based on email input
    };

  return (
    <CContainer fluid className="login-page">
      <CRow className="h-100">
      <ToastNotification
        visible={toastVisible}
        message={toastMessage}
        onClose={() => setToastVisible(false)}
      />
        {/* Left Side - Full Illustration */}
        <CCol md={8} className="login-left">
          <img src={illustration} alt="Illustration" className="illustration-img" />
        </CCol>

        {/* Right Side - Sign In Form */}
        <CCol md={4} className="login-right d-flex flex-column align-items-center justify-content-center">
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
                type={passwordVisible ? "text" : "password"} // Toggle between text and password
                placeholder="Password"
                icon={<CIcon icon={cilLockLocked} />} // Icon for password input
                className="mb-3 input-field" // Use input-field class
                id="passwordField"
                value={password}
                onChange={(e) => setPassword(e.target.value)} // Update password state
              />
              <div
                onClick={() => setPasswordVisible(prev => !prev)} // Toggle visibility state
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)', // Center vertically
                  cursor: 'pointer', // Change cursor to pointer
                  color:'white'
                }}
              >
                {passwordVisible ? (
                  <CIcon icon={cilLockLocked} /> // Change to a lock icon or any other available icon
                ) : (
                  <CIcon icon={cilLockUnlocked} /> // Change to a lock icon or any other available icon
                )}
              </div>
            </div>
            <CButton color="primary" className="login-button w-100 mt-4" type="submit">Login</CButton>
          </CForm>
        </CCol> 
      </CRow>
    </CContainer>
  );
};

export default Login;