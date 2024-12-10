import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'

import { CCloseButton, CSidebar, CSidebarBrand, CSidebarHeader } from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'

import { AppSidebarNav } from './AppSidebarNav'

import logo from 'src/assets/images/iBeatLogo.svg'
import { sygnet } from 'src/assets/brand/sygnet'

// sidebar nav config
import {getUserNav} from '../_nav'

const AppSidebar = () => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)
  // const [userRole, setUserRole] = useState(sessionStorage.getItem('role'))


  // useEffect(() => {
  //   const handleRoleChange = () => {

  //     setUserRole(updatedRole)
  //   }
  
  //   window.addEventListener('roleChange', handleRoleChange)
  //   return () => {
  //     window.removeEventListener('roleChange', handleRoleChange)
  //   }
  // }, [])
 

  return (
    <CSidebar
      // className="border-end"
      style={{ backgroundColor: 'white', border: 'none' }}
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => {
        dispatch({ type: 'set', sidebarShow: visible })
      }}
    >
      <CSidebarHeader>
        <CSidebarBrand as={NavLink} to="/">
          {/* <CIcon customClassName="sidebar-brand-full" icon={logo} height={32} /> */}
          <img src={logo} alt="Logo" height={32} />
          {/* <CIcon customClassName="sidebar-brand-narrow" icon={sygnet} height={32} /> */}
        </CSidebarBrand>
        {/* <CCloseButton
          className="d-lg-none"
          dark
          onClick={() => dispatch({ type: 'set', sidebarShow: false })}
        />
        <CSidebarToggler
          onClick={() => dispatch({ type: 'set', sidebarUnfoldable: !unfoldable })}
        /> */}
      </CSidebarHeader>
      <AppSidebarNav items={getUserNav(sessionStorage.getItem('role'))} />
    </CSidebar>
  )
}

export default React.memo(AppSidebar)
