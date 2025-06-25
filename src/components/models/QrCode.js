import { CModal, CModalHeader, CModalBody } from '@coreui/react-pro'
import { useRef, useEffect, useCallback } from 'react'
import { QRCode } from 'react-qrcode-logo'
import Logo from 'src/assets/images/Logo.png'

const QrCodeModal = ({ isVisible, onClose, value }) => {
  const qrCodeRef = useRef(null)
  const canvasRef = useRef(null)

  const QR_WIDTH_MM = 30
  const QR_HEIGHT_MM = 28
  const QR_RADIUS_MM = 3

  const mmToPixels = (mm) => Math.round((mm * 96) / 25.4)
  const qrWidthPx = mmToPixels(QR_WIDTH_MM)
  const qrHeightPx = mmToPixels(QR_HEIGHT_MM)
  const qrRadiusPx = mmToPixels(QR_RADIUS_MM)

  const qrValue = value?.trim() || 'https://example.com'

  useEffect(() => {
    if (qrCodeRef.current) {
      canvasRef.current = qrCodeRef.current.querySelector('canvas')
    }
  }, [isVisible])

  const downloadPNG = useCallback(() => {
    setTimeout(() => {
      if (!qrCodeRef.current) {
        console.error('QR code element not found')
        return
      }
      const canvas = qrCodeRef.current.querySelector('canvas')
      if (!canvas) {
        console.error('Canvas element not found')
        return
      }

      // Create a new canvas to apply rounded corners
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = qrWidthPx
      tempCanvas.height = qrHeightPx
      const ctx = tempCanvas.getContext('2d')

      // Draw rounded rectangle as a clipping mask
      ctx.beginPath()
      ctx.moveTo(qrRadiusPx, 0)
      ctx.arcTo(qrWidthPx, 0, qrWidthPx, qrHeightPx, qrRadiusPx)
      ctx.arcTo(qrWidthPx, qrHeightPx, 0, qrHeightPx, qrRadiusPx)
      ctx.arcTo(0, qrHeightPx, 0, 0, qrRadiusPx)
      ctx.arcTo(0, 0, qrWidthPx, 0, qrRadiusPx)
      ctx.closePath()
      ctx.clip()

      // Draw the QR code canvas onto the clipped canvas
      ctx.drawImage(canvas, 0, 0, qrWidthPx, qrHeightPx)

      const url = tempCanvas.toDataURL('image/png')
      const a = document.createElement('a')
      a.href = url
      a.download = `qr-code-${value || 'device'}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 100) // 100ms delay to ensure canvas is rendered
  }, [value, qrWidthPx, qrHeightPx, qrRadiusPx])

  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm" backdrop="static">
      <CModalHeader className="border-0 w-100 text-center">
        <h5 className="modal-title w-100">Device QR Code</h5>
      </CModalHeader>
      <CModalBody className="d-flex flex-column align-items-center">
        <div
          ref={qrCodeRef}
          style={{
            width: `${qrWidthPx}px`,
            height: `${qrHeightPx}px`,
            // borderRadius: `${qrRadiusPx}px`,
            overflow: 'hidden', // Clip the QR code to rounded corners
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <QRCode
            value={qrValue}
            size={qrWidthPx - 4} // Full size to avoid padding
            logoImage={Logo}
            logoWidth={mmToPixels(6)}
            logoHeight={mmToPixels(6)}
            removeQrCodeBehindLogo
            ecLevel="H"
            quietZone={2} // No quiet zone to keep only QR code
            fgColor="#000000"
            bgColor="#FFFFFF"
            qrStyle="dots"
            eyeColor={{
              outer: '#407BFF',
              inner: '#407BFF',
            }}
            eyeRadius={[
              { outer: 5, inner: 2 },
              { outer: 5, inner: 2 },
              { outer: 5, inner: 2 },
            ]}
          />
        </div>
        <div className="mt-3 fw-bold text-center text-truncate" style={{ maxWidth: qrWidthPx }}>
          {qrValue}
        </div>
        <button onClick={downloadPNG} className="btn btn-primary mt-3 px-4">
          Download QR Code
        </button>
      </CModalBody>
    </CModal>
  )
}

export default QrCodeModal
