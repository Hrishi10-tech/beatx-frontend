import { CToast, CToastBody, CToaster, CToastClose } from '@coreui/react-pro';
import { useState } from 'react';
import { Check, X } from 'lucide-react'; // Importing both success and error icons

const useToast = () => {
    const [toasts, setToasts] = useState([]);

    // Updated showToast to accept message, color, textColor, and type
    const showToast = (message,type = "success") => {
        setToasts((prevToasts) => [...prevToasts, { message, type }]);
    };

    const closeToast = (index) => {
        setToasts((prevToasts) => prevToasts.filter((_, i) => i !== index));
    };

    const renderToasts = (
        <CToaster placement="top-end">
            {toasts.map((toast, index) => (
                <CToast
                    key={index}
                    visible={true}
                    autohide={true}
                    color={toast.type}
                    delay={2000}
                    className="ctoast"
                >
                    <div
                        style={{
                            position: 'relative', // Positioning container relative to place close button
                        }}
                    >
                        <CToastClose
                            onClick={() => closeToast(index)}
                            className="ctoast-close"
                        >
                            &times;
                        </CToastClose>
                        <CToastBody
                            className="ms-2 gap-2 d-flex align-items-center"
                            style={{ color: toast.type === "success" ? "#14BA6D" :  "#DC2626", }}
                        >
                            {/* Dynamic Icon */}
                            <div
                                style={{
                                    width: '24px', // Circle size
                                    height: '24px',
                                    borderRadius: '50%', // Circular shape
                                    backgroundColor: toast.type === "success" ? "#14BA6D" :  "#DC2626", // Dynamic background color
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginRight: '8px', // Space between icon and message
                                }}
                            >
                                {toast.type === "success" ? (
                                    <Check
                                        size={16}
                                        style={{
                                            color: 'white', // Icon color
                                        }}
                                    />
                                ) : (
                                    <X
                                        size={16}
                                        style={{
                                            color: 'white', // Icon color
                                        }}
                                    />
                                )}
                            </div>
                            {toast.message}
                        </CToastBody>
                    </div>
                </CToast>
            ))}
        </CToaster>
    );

    return { showToast, renderToasts };
};

export default useToast;
