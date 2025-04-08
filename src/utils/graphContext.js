import { createContext, useState, useContext, useEffect } from "react";

// Create Context
const SelectedFileContext = createContext();

// Provider Component
export const SelectedFileProvider = ({ children }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [denoiseEnabled, setDenoiseEnabled] = useState(() => {
    const storedDenoiseEnabled = localStorage.getItem('denoiseEnabled');
    return storedDenoiseEnabled === 'true';
  });
  const [denoiseEnabledFlag, setDenoiseEnabledFlag] = useState(() => {
    const storedDenoiseEnabled = localStorage.getItem('denoiseEnabledFlag');
    return storedDenoiseEnabled === 'true';
  });

  useEffect(() => {
    localStorage.setItem('denoiseEnabled', denoiseEnabled);
  }, [denoiseEnabled]);

  useEffect(() => {
    localStorage.setItem('denoiseEnabledFlag', denoiseEnabledFlag);
  }, [denoiseEnabledFlag]);
  
  return (
    <SelectedFileContext.Provider 
      value={{ 
        selectedFile, 
        setSelectedFile, 
        selectedIndex, 
        setSelectedIndex,
        denoiseEnabled,
        setDenoiseEnabled,
        denoiseEnabledFlag,
        setDenoiseEnabledFlag
      }}
    >
      {children}
    </SelectedFileContext.Provider>
  );
};

// Custom Hook for easy access
export const useSelectedFile = () => useContext(SelectedFileContext);