import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logout } from '../service/login'

const INACTIVITY_LIMIT = 15 * 60 * 1000 // 15 minutes

const useAutoLogout = (setIsAuthenticated) => {
  const navigate = useNavigate()

  useEffect(() => {
    const handleLogout = () => {
      logout()
      sessionStorage.clear()
      setIsAuthenticated(false)
      navigate('/login', { replace: true })
    }

    const updateActivity = () => {
      sessionStorage.setItem('lastActivityTime', Date.now().toString())
    }

    const checkInactivity = () => {
      const last = parseInt(sessionStorage.getItem('lastActivityTime') || '0', 10)
      if (Date.now() - last > INACTIVITY_LIMIT) {
        handleLogout()
      }
    }

    // Events to track user activity
    const events = ['mousemove', 'keydown', 'scroll', 'click']
    events.forEach((event) => window.addEventListener(event, updateActivity))

    // Initial activity record
    updateActivity()

    // Check on mount (for reload or tab reopen)
    checkInactivity()

    // Periodically check for inactivity
    const interval = setInterval(checkInactivity, 60 * 1000) // check every 1 min

    return () => {
      clearInterval(interval)
      events.forEach((event) => window.removeEventListener(event, updateActivity))
    }
  }, [navigate, setIsAuthenticated])
}

export default useAutoLogout
