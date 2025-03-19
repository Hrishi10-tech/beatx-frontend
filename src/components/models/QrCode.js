import { CModal, CModalHeader, CModalBody } from "@coreui/react-pro";
import { QRCode } from "react-qrcode-logo";
import Logo from "src/assets/images/Logo.png"

const QrCodeModal = ({ isVisible, onClose, value }) => {
  return (
    <CModal visible={isVisible} onClose={onClose} alignment="center" size="sm">
      <CModalHeader className="border-0 w-100 text-center">
        <h5 className="modal-title w-100">Device QR Code</h5>
      </CModalHeader>
      <CModalBody className="d-flex flex-column align-items-center">
        <QRCode
          value={value}
          size={150}
          logoImage={Logo}
          logoWidth={45}
          logoHeight={45}
          logoOpacity={1}
          qrStyle="dots"
          removeQrCodeBehindLogo={true}
          eyeRadius={10}
        />
       <div className="mt-3 fw-bold text-center">{value}</div>
      </CModalBody>
    </CModal>
  );
};

export default QrCodeModal;
