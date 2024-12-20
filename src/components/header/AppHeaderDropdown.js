import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CDropdown,
  CDropdownDivider,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react-pro'
import {
  cilUser,
  cilAccountLogout,
  cilPen
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import ChangePasswordModal from 'src/components/models/ChangePassword.js'
const username = sessionStorage.getItem('username')

const handleLogout = () => {
  sessionStorage.clear() // Clear all sessionStorage data
  console.log(sessionStorage.getItem('role'));  // Should return null after clear
  window.location.reload();
}

const AppHeaderDropdown = () => {
  const { t } = useTranslation()
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState(false)
  return (
    <CDropdown variant="nav-item" alignment="end">
      <CDropdownToggle className="py-0" caret={false}>
      <div className="custom-avatar">
          <CIcon icon={cilUser} size="lg" />
        </div>
      </CDropdownToggle>
      <CDropdownMenu className="pt-0 custom-dropdown-menu">
      <div className="user-info-container">
  <div className="user-icon">
    <CIcon icon={cilUser} size="lg" />
  </div>
  <div className="username">{username}</div>
</div>
<CDropdownDivider />
        <CDropdownItem onClick={() => setChangePasswordModalVisible(true)}>
        <CIcon icon={cilPen} className="me-2" />
         Change Password
        </CDropdownItem>
        <CDropdownDivider />
        <CDropdownItem href='#'onClick={handleLogout}>
        <CIcon icon={cilAccountLogout} className="me-2" />
          {t('logout')}
        </CDropdownItem>
      </CDropdownMenu>
      <ChangePasswordModal isVisible={changePasswordModalVisible} onClose={() => setChangePasswordModalVisible(false)}/>
    </CDropdown>
  )
}

export default AppHeaderDropdown
