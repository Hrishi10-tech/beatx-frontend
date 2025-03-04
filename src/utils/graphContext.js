import { createContext, useState, useContext } from "react";

// Create Context
const SelectedFileContext = createContext();

// Provider Component
export const SelectedFileProvider = ({ children }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null); // ✅ Add selectedIndex
  
  return (
    <SelectedFileContext.Provider value={{ selectedFile, setSelectedFile, selectedIndex, setSelectedIndex }}>
      {children}
    </SelectedFileContext.Provider>
  );
};

// Custom Hook for easy access
export const useSelectedFile = () => useContext(SelectedFileContext);