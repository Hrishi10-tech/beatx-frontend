import { CModal, CModalHeader, CModalBody } from '@coreui/react-pro'
import * as htmlToImage from 'html-to-image'
import { useRef, useCallback } from 'react'
import { QRCode } from 'react-qrcode-logo'

import Logo from 'src/assets/images/Logo.png'

const QrCodeModal = ({ isVisible, onClose, value }) => {
  const qrCodeRef = useRef(null)

  const downloadQRCode = useCallback(() => {
    if (qrCodeRef.current === null) {
      return
    }

    htmlToImage
      .toPng(qrCodeRef.current, {
        quality: 1,
        pixelRatio: 2, // for higher resolution
      })
      .then((dataUrl) => {
        const link = document.createElement('a')
        link.download = `qr-code-${value || 'device'}.png`
        link.href = dataUrl
        link.click()
      })
      .catch((err) => {
        console.error('Error downloading QR code:', err)
      })
  }, [value])

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm" backdrop="static">
      <CModalHeader className="border-0 w-100 text-center">
        <h5 className="modal-title w-100">Device QR Code</h5>
      </CModalHeader>
      <CModalBody className="d-flex flex-column align-items-center">
        <div ref={qrCodeRef}>
          <QRCode
            value={value}
            size={150}
            logoImage={Logo}
            logoWidth={35}
            logoHeight={35}
            logoOpacity={1}
            removeQrCodeBehindLogo={true}
            ecLevel="H"
            quietZone={10}
            fgColor="#000000"
            bgColor="#FFFFFF"
            qrStyle="dots"
          />
        </div>
        <div className="mt-3 fw-bold text-center">{value}</div>
        <button onClick={downloadQRCode} className="btn btn-primary mt-3 px-4">
          Download QR Code
        </button>
      </CModalBody>
    </CModal>
  )
}

export default QrCodeModal
