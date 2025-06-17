import { CContainer } from '@coreui/react-pro'
import React, { Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import routes from '../routes'
import { clearDBBasedOnPath } from '../utils/indexDB'
import Loader from '../utils/pageLoader'

const AppContent = () => {
  const location = useLocation()

  // List of routes that should render outside the container
  const fullScreenRoutes = ['/technician/mct/view/graph']

  // Check if the current route is a full-screen route
  const isFullScreen = fullScreenRoutes.includes(location.pathname)

  const technicianViewPage = ['/technician/mct/view']
  const technicianMct = ['/technician/mct']
  const isTechnician = [...technicianViewPage, ...technicianMct].some((route) =>
    location.pathname.startsWith(route)
  );
  useEffect(() => {
    const metaTag = document.querySelector("meta[name='viewport']");
    if (!metaTag) return;
    const content = isTechnician
      ? 'width=device-width, initial-scale=1, shrink-to-fit=no'
      : 'width=1024';
    metaTag.setAttribute('content', content);
  }, [isTechnician]);

  useEffect(() => {
    async function handlePathAndClearDB() {
      const path = location.pathname

      // Define the paths where you want to clear the database
      const pathsToClearDB = ['/technician/mct']

      if (pathsToClearDB.includes(path)) {
        try {
          await clearDBBasedOnPath()
        } catch (error) {
          console.error('Failed to clear database:', error)
        }
      } else {
        console.log(`No action needed for path: ${path}`)
      }
    }

    handlePathAndClearDB()
  }, [location.pathname])

  return (
    <>
      {isFullScreen ? (
        <Suspense fallback={<Loader />}>
          <Routes>
            {routes.map((route, idx) => {
              return (
                route.element && (
                  <Route
                    key={idx}
                    path={route.path}
                    exact={route.exact}
                    name={route.name}
                    element={<route.element />}
                  />
                )
              )
            })}
            <Route path="/" element={<Navigate to="name" replace />} />
          </Routes>
        </Suspense>
      ) : (
        <CContainer lg className="px-4">
          <Suspense fallback={<Loader />}>
            <Routes>
              {routes.map((route, idx) => {
                return (
                  route.element && (
                    <Route
                      key={idx}
                      path={route.path}
                      exact={route.exact}
                      name={route.name}
                      element={<route.element />}
                    />
                  )
                )
              })}
              <Route path="/" element={<Navigate to="name" replace />} />
            </Routes>
          </Suspense>
        </CContainer>
      )}
    </>
  )
}

export default React.memo(AppContent)
