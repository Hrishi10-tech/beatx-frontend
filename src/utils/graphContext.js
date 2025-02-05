import { createContext, useState, useContext } from "react";

// Create Context
const SelectedFileContext = createContext();

// Custom Hook for easy access
export const useSelectedFile = () => useContext(SelectedFileContext);

// Provider Component
export const SelectedFileProvider = ({ children }) => {
  const [selectedFile, setSelectedFile] = useState(null);

  return (
    <SelectedFileContext.Provider value={{ selectedFile, setSelectedFile }}>
      {children}
    </SelectedFileContext.Provider>
  );
};
