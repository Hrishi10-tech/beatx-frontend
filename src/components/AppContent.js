import React, { Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CContainer, CSpinner } from '@coreui/react-pro';
import routes from '../routes';
import AppPageTitle from './AppPageTitle'
import { clearDBBasedOnPath } from '../utils/indexDB';

const AppContent = () => {
  const location = useLocation();

  // List of routes that should render outside the container
  const fullScreenRoutes = ['/technician/mct/view/graph'];

  // Check if the current route is a full-screen route
  const isFullScreen = fullScreenRoutes.includes(location.pathname);

  useEffect(() => {
    async function handlePathAndClearDB() {
      const path = location.pathname;

      // Define the paths where you want to clear the database
      const pathsToClearDB = ["/technician/mct"];

      if (pathsToClearDB.includes(path)) {
        try {
          await clearDBBasedOnPath();
          console.log("Database cleared successfully.");
        } catch (error) {
          console.error("Failed to clear database:", error);
        }
      } else {
        console.log(`No action needed for path: ${path}`);
      }
    }

    handlePathAndClearDB();
  }, [location.pathname]);

  return (
    <>
      {isFullScreen ? (
        <Suspense fallback={<CSpinner color="primary" />}>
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
              );
            })}
            <Route path="/" element={<Navigate to="name" replace />} />
          </Routes>
        </Suspense>
      ) : (
        <CContainer lg className="px-4">
          {/* <AppPageTitle /> */}
          <Suspense fallback={<CSpinner color="primary" />}>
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
                );
              })}
              <Route path="/" element={<Navigate to="name" replace />} />
            </Routes>
          </Suspense>
        </CContainer>
      )}
    </>
  );
};

export default React.memo(AppContent);
