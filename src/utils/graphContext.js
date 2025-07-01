import { createContext, useState, useContext, useEffect } from 'react'

// Create Context
const SelectedFileContext = createContext()

// Provider Component
export const SelectedFileProvider = ({ children }) => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [denoiseEnabled, setDenoiseEnabled] = useState(() => {
    const storedDenoiseEnabled = sessionStorage.getItem('denoiseEnabled')
    return storedDenoiseEnabled === 'true'
  })
  const [denoiseEnabledFlag, setDenoiseEnabledFlag] = useState(() => {
    const storedDenoiseEnabled = sessionStorage.getItem('denoiseEnabledFlag')
    return storedDenoiseEnabled === 'true'
  })
  const [isEcgStripUpdate, setEcgStripUpdate] = useState(() => {
    const stored = localStorage.getItem('isEcgStripUpdate')
    return stored === 'true' // true if stored as string "true", otherwise false
  })

  useEffect(() => {
    sessionStorage.setItem('denoiseEnabled', denoiseEnabled)
  }, [denoiseEnabled])

  useEffect(() => {
    sessionStorage.setItem('denoiseEnabledFlag', denoiseEnabledFlag)
  }, [denoiseEnabledFlag])

  useEffect(() => {
    localStorage.setItem('isEcgStripUpdate', isEcgStripUpdate)
  }, [isEcgStripUpdate])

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
        setDenoiseEnabledFlag,
        isEcgStripUpdate,
        setEcgStripUpdate,
      }}
    >
      {children}
    </SelectedFileContext.Provider>
  )
}

// Custom Hook for easy access
export const useSelectedFile = () => useContext(SelectedFileContext)
