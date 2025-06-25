import { CSpinner, useColorModes } from '@coreui/react-pro'
import React, { Suspense, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Route, Routes, Navigate } from 'react-router-dom'
import 'animate.css'
import './scss/style.scss'
import './scss/examples.scss'
import useAutoLogout from './hooks/autoLogout'

// Containers
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

// Pages
const Login = React.lazy(() => import('./views/pages/login/Login'))
const ForgetPassword = React.lazy(() => import('./views/pages/forgetPassword/forgetPassword'))
const OtpVerification = React.lazy(() => import('./views/pages/forgetPassword/otpVerification'))
const ResetPassword = React.lazy(() => import('./views/pages/forgetPassword/resetPassword'))

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    sessionStorage.getItem('isLoggedIn') === 'true',
  )
  const [hasStartedPolling, setHasStartedPolling] = useState(false)

  useAutoLogout(setIsAuthenticated)

  const { isColorModeSet, setColorMode } = useColorModes(
    'coreui-pro-react-admin-template-theme-modern',
  )
  const storedTheme = useSelector((state) => state.theme)

  // Sync auth state on login event
  useEffect(() => {
    const onAuthChanged = () => {
      const token = sessionStorage.getItem('isLoggedIn')
      setIsAuthenticated(token === 'true')
      setHasStartedPolling(token === 'true')
    }

    window.addEventListener('authChanged', onAuthChanged)

    if (sessionStorage.getItem('isLoggedIn') === 'true') {
      setIsAuthenticated(true)
      setHasStartedPolling(true)
    }

    return () => {
      window.removeEventListener('authChanged', onAuthChanged)
    }
  }, [])

  // ✅ Auto logout if another user logs in (cross-tab)
  useEffect(() => {
    const logoutIfUserChanged = () => {
      const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true'
      const thisTabUser = sessionStorage.getItem('username')
      const globalUser = localStorage.getItem('currentUser')

      if (isLoggedIn && thisTabUser && globalUser && thisTabUser !== globalUser) {
        // Another user logged in — logout this tab
        const reason = localStorage.getItem('logoutReason')
        if (reason) {
          alert(reason)
          localStorage.removeItem('logoutReason')
        }

        sessionStorage.clear()
        sessionStorage.setItem('isLoggedIn', 'false')
        setIsAuthenticated(false)
        window.location.href = '/'
      }
    }

    const interval = setInterval(logoutIfUserChanged, 2000)

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        logoutIfUserChanged()
      }
    })

    return () => clearInterval(interval)
  }, [])

  // Fast and long polling for token state changes
  useEffect(() => {
    if (!hasStartedPolling) return

    const updateAuthState = () => {
      const token = sessionStorage.getItem('isLoggedIn')
      setIsAuthenticated(token === 'true')
    }

    updateAuthState()

    const rapidInterval = setInterval(updateAuthState, 10)
    const rapidStopper = setTimeout(() => clearInterval(rapidInterval), 3000)
    const longInterval = setInterval(updateAuthState, 50000)

    return () => {
      clearInterval(rapidInterval)
      clearTimeout(rapidStopper)
      clearInterval(longInterval)
    }
  }, [hasStartedPolling])

  // Theme handling
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split('?')[1])
    const theme = urlParams.get('theme') && urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]
    if (theme) {
      setColorMode(theme)
    }

    if (!isColorModeSet()) {
      setColorMode(storedTheme)
    }
  }, [])

  return (
    <Suspense
      fallback={
        <div className="pt-3 text-center">
          <CSpinner color="primary" variant="grow" />
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgetPassword" element={<ForgetPassword />} />
        <Route path="/otpVerification" element={<OtpVerification />} />
        <Route
          path="/resetPassword"
          element={isAuthenticated ? <ResetPassword /> : <Navigate to="/login" />}
        />
        <Route path="/*" element={isAuthenticated ? <DefaultLayout /> : <Navigate to="/login" />} />
      </Routes>
    </Suspense>
  )
}

export default App
