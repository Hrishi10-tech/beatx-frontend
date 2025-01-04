import React, { useEffect } from 'react'
import { AppAside, AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'

const DefaultLayout = () => {

  


  
  return (
    <>
      <AppSidebar />
      <div className="wrapper d-flex flex-column min-vh-100">
        <AppHeader />
        <div className="body flex-grow-1" style={{ paddingTop: '0px', marginTop: '0px',overflow:'hidden' }}>
          <AppContent />
        </div>
        {/* <AppFooter /> */}
      </div>
      <AppAside />
    </>
  )
}

export default DefaultLayout
