import React, { Suspense, useEffect,useState } from 'react'
import { HashRouter, Route, Routes ,Navigate} from 'react-router-dom'
import { useSelector } from 'react-redux';
import 'animate.css';
import { CSpinner, useColorModes } from '@coreui/react-pro'
import './scss/style.scss'

// We use those styles to show code examples, you should remove them in your application.
import './scss/examples.scss'

// Containers
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

// Pages
const Login = React.lazy(() => import('./views/pages/login/Login'))
const ForgetPassword = React.lazy(() => import('./views/pages/forgetPassword/forgetPassword'))
const OtpVerification = React.lazy(() => import('./views/pages/forgetPassword/otpVerification'))
const ResetPassword = React.lazy(() => import('./views/pages/forgetPassword/resetPassword'))
// Email App
const EmailApp = React.lazy(() => import('./views/apps/email/EmailApp'))

const App = () => {
 
  const { isColorModeSet, setColorMode } = useColorModes(
    'coreui-pro-react-admin-template-theme-modern',
  )
  const storedTheme = useSelector((state) => state.theme)
const [isAuthenticated, setIsAuthenticated] = useState(!!sessionStorage.getItem('IdToken'));

  useEffect(() => {
    // Function to monitor token changes
    const updateAuthState = () => {
      const token = sessionStorage.getItem('IdToken');
      setIsAuthenticated(!!token);
    };

    // Listen to storage events and manual updates
    const interval = setInterval(updateAuthState, 1000); // Polling as sessionStorage doesn't trigger storage events in the same tab

    return () => {
      clearInterval(interval); // Cleanup on unmount
    };
  }, []);
 
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split('?')[1])
    const theme = urlParams.get('theme') && urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]
    if (theme) {
      setColorMode(theme)
    }

    if (isColorModeSet()) {
      return
    }

    setColorMode(storedTheme)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

 

  return (
    <HashRouter>
      <Suspense
        fallback={
          <div className="pt-3 text-center">
            <CSpinner color="primary" variant="grow" />
          </div>
        }
      >
        <Routes>
            {/* Root route redirects to login */}
            <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgetPassword" element={<ForgetPassword />} />
          <Route path="/otpVerification" element={<OtpVerification />} />
          {/* <Route path="/resetPassword" element={<ResetPassword />} /> */}
          <Route path="/resetPassword" element={isAuthenticated ? <ResetPassword /> : <Navigate to="/login" />} />

          {/* <Route path="*" element={<DefaultLayout />} /> */}
          <Route path="/*" element={isAuthenticated ? <DefaultLayout /> : <Navigate to="/login" />} />
        </Routes>
      </Suspense>
    </HashRouter>
  )
}

export default App
