import React from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'

import { CSidebar, CSidebarBrand, CSidebarHeader } from '@coreui/react-pro'

import { AppSidebarNav } from './AppSidebarNav'

import logo from 'src/assets/images/iBeatLogo.svg'

// sidebar nav config
import { getUserNav } from '../_nav'

const AppSidebar = () => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  return (
    <CSidebar
      style={{
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
        position: 'fixed',
        transition: 'transform 0.3s ease', 
        transform: sidebarShow ? 'translateX(0)' : 'translateX(-150%)'
      }}
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => {
        dispatch({ type: 'set', sidebarShow: visible })
      }}
    >
      <CSidebarHeader style={{ display: 'flex', justifyContent: 'center' }}>
        <CSidebarBrand as={NavLink} to="/">
          <img src={logo} alt="Logo" height={32} />
        </CSidebarBrand>
      </CSidebarHeader>
      <AppSidebarNav items={getUserNav(sessionStorage.getItem('role'))} />
    </CSidebar>
  )
}

export default React.memo(AppSidebar)
