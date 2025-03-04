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
      style={{
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)', // Optional: add a box shadow
        // margin: '5px', // Add 10px margin on all sides
        // borderRadius:'20px',
        position: 'fixed',
        // top: '10px', // Adjust for top margin
        // left: '10px', // Adjust for left margin
        // right: '10px', // Adjust for right margin
        // bottom: '10px', // Adjust for bottom margin
        transition: 'transform 0.3s ease', // Smooth transition for opening/closing
        transform: sidebarShow ? 'translateX(0)' : 'translateX(-150%)', // Sidebar movement based on the toggle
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
