import React from 'react'
import { CModal, CModalHeader, CModalBody } from '@coreui/react-pro'
import QRCode from "react-qr-code";

const QrCodeModal = ({ isVisible, onClose,value}) => {
  return (
    <>
      <CModal visible={isVisible} onClose={onClose} alignment="center" size="md">
        <CModalHeader className="border-0">
          <h5 className="modal-title">Device QR Code</h5>
        </CModalHeader>
        <CModalBody>
        <div style={{ height: "auto", margin: "0 auto", maxWidth: 64, width: "100%" }}>
      <QRCode
       size={256}
       style={{ height: "auto", maxWidth: "100%", width: "100%" }}
       value={value}
       viewBox={`0 0 256 256`}
     />
      </div>
        </CModalBody>
      </CModal>
    </>
  )
}

export default QrCodeModal
