import React from 'react'
import { useLocation } from 'react-router-dom'
import routes from '../routes'

const AppPageTitle = () => {
  const currentLocation = useLocation().pathname

  const getRouteName = (pathname, routes) => {
    const currentRoute = routes.find((route) => route.path === pathname)
    return currentRoute ? currentRoute.name : 'Unknown Page'
  }

  const pageName = getRouteName(currentLocation, routes)

  return (
    <div className="fs-4 fw-semibold">{pageName}</div>
  )
}

export default React.memo(AppPageTitle)
