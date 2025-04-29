import { CBadge } from '@coreui/react-pro'
import PropTypes from 'prop-types'
import React from 'react'

const ProBadge = (props) => {
  let { children, ...attributes } = { ...props }
  return (
    <CBadge
      href="https://coreui.io/pro/react/"
      color="danger-gradient"
      target="_blank"
      rel="noreferrer noopener"
      {...attributes}
    >
      {children ? children : 'CoreUI PRO Plugin'}
    </CBadge>
  )
}

ProBadge.propTypes = {
  children: PropTypes.node,
}

export default React.memo(ProBadge)
