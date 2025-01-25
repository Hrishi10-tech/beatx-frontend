import React, { useState } from 'react';
import { CButton, CContainer, CCol, CFormInput, CFormText } from '@coreui/react-pro';
import logo from 'src/assets/images/iBeatLogo.svg'; // Replace with your logo path
import { changePassword } from 'src/service/login.js'; // Add your API services here
import { Eye, EyeOff } from 'lucide-react';
import useToast from 'src/utils/toast.js';
import { useNavigate } from 'react-router-dom';

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { showToast, renderToasts } = useToast();
  const navigate = useNavigate();

  // Validate password
  const validatePassword = () => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,20}$/;
    return passwordRegex.test(newPassword);
  };

  // Handle reset password
  const handleReset = async () => {
    if (!validatePassword()) {
            let errorMessage = 'Password must meet the following criteria:\n';
        
            // Check for minimum and maximum length
            if (newPassword.length < 8 || newPassword.length > 20) {
              errorMessage += 'Must be between 8 and 20 characters.\n';
            }
        
            // Check for lowercase letter
            if (!/[a-z]/.test(newPassword)) {
              errorMessage += 'Must contain at least one lowercase letter.\n';
            }
        
            // Check for uppercase letter
            if (!/[A-Z]/.test(newPassword)) {
              errorMessage += 'Must contain at least one uppercase letter.\n';
            }
        
            // Check for digit
            if (!/[0-9]/.test(newPassword)) {
              errorMessage += 'Must contain at least one number.\n';
            }
        
            // Check for special character
            if (!/[!@#$%^&*]/.test(newPassword)) {
              errorMessage += 'Must contain at least one special character.\n';
            }
        
      showToast(errorMessage, 'danger');
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast('New password and confirm password do not match.', 'danger');
      return;
    }

    try {
        const response=await changePassword({ password: newPassword })
        if (response.success) {
            showToast('Password reset successfully.', 'success');
            sessionStorage.clear(); // Clear session storage only after successful password reset
            navigate('/'); // Navigate to login page
          } else {
            // Display error message from the API response
            showToast(response.message || 'Failed to reset password. Please try again.', 'danger');
          }
    } catch (error) {
        // console.log(error)
        const errorData = error.response?.data;
        showToast(errorData.message || 'An error occurred','danger');
    }
  };

  return (
    <CContainer fluid className="d-flex flex-column align-items-center justify-content-center vh-100">
      {renderToasts}
      {/* Logo */}
      <img src={logo} alt="iBeat Logo" className="mb-4" height={50} />

      {/* Reset Password Section */}
      <CCol md={4} xs={10} className="text-center">
        <h3 className="mb-3">Reset Password</h3>

        {/* New Password */}
        <div className="mb-3 position-relative">
          <CFormInput
            type={showNewPassword ? 'text' : 'password'}
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <i
            className="eye-icon"
            style={{
              position: 'absolute',
              right: '10px',
              top: '10px',
              cursor: 'pointer',
            }}
            onClick={() => setShowNewPassword(!showNewPassword)}
          >
            {showNewPassword ? <EyeOff /> : <Eye />}
          </i>
        </div>

        {/* Confirm Password */}
        <div className="mb-3 position-relative">
          <CFormInput
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <i
            className="eye-icon"
            style={{
              position: 'absolute',
              right: '10px',
              top: '10px',
              cursor: 'pointer',
            }}
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeOff /> : <Eye />}
          </i>
        </div>

        {/* Reset Button */}
        <CButton color="primary" className="w-100" onClick={handleReset}>
          Reset
        </CButton>
      </CCol>
    </CContainer>
  );
};

export default ResetPassword;
