import { CToast, CToastBody, CToastHeader, CToaster } from '@coreui/react-pro';
import { useState } from 'react';

const useToast = () => {
    const [toasts, setToasts] = useState([]);

    const showToast = (message) => {
        setToasts([...toasts, message]);
    };

    return {
        toasts,
        showToast,
        renderToasts: () => (
            <CToaster placement="top-end" position="toast-top-end">
                {toasts.map((toast, index) => (
                    <CToast key={index} autohide={3000} visible={true}>
                        <CToastHeader closeButton>Notification</CToastHeader>
                        <CToastBody>{toast}</CToastBody>
                    </CToast>
                ))}
            </CToaster>
        ),
    };
};

export default useToast;
