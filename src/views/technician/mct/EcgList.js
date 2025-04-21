import { Activity, ArrowBigRight, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CCardHeader,
  CTable,
  CTableBody,
  CTableRow,
  CTableDataCell,
  CContainer,
  CPagination,
  CPaginationItem,
} from '@coreui/react-pro'
import axios from 'axios'
import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getECGFile, getECGList } from '../../../service/technician'
import useEcgValue from '../../../hooks/useEcgValue'
import { formatTimestamp } from '../../../utils/Utility'
import { useSelectedFile } from '../../../utils/graphContext'
import CIcon from '@coreui/icons-react'
import { cilCalendar } from '@coreui/icons'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Tooltip } from 'react-tooltip'
import Loader from '../../../utils/pageLoader'
import { clearDBBasedOnPath } from '../../../utils/indexDB'
import useIsDesktop from '../../../utils/useIsDesktop'
import useToast from 'src/utils/toast.js'

const EcgList = () => {
  const user = localStorage.getItem('username')
  const navigate = useNavigate()
  const location = useLocation()
  const isDesktop = useIsDesktop()
  const [loading, setLoading] = useState(false)
  const { EntireEcgData = [], AllpatientData } = location.state || {}
  const [patientData, setpatientData] = useState(() => {
    const storedPatientData = localStorage.getItem('patientData')
    return storedPatientData ? JSON.parse(storedPatientData) : AllpatientData
  })
  const [allEcgList, setAllEcgList] = useState(() => {
    const storedEcgData = localStorage.getItem('allEcgList')
    return storedEcgData ? JSON.parse(storedEcgData) : EntireEcgData
  })
  const [EcgList, setEcgList] = useState(() => {
    const storedEcgList = localStorage.getItem('EcgList')
    return storedEcgList ? JSON.parse(storedEcgList) : allEcgList
  })
  const patientId = patientData.patientId
  const physicianId = patientData.physicianId
  const [currentPage, setCurrentPage] = useState(() => {
    return parseInt(localStorage.getItem('currentPage')) || 1
  })
  const {
    selectedFile,
    setSelectedFile,
    setSelectedIndex,
    denoiseEnabled,
    setDenoiseEnabled,
    denoiseEnabledFlag,
    setDenoiseEnabledFlag,
  } = useSelectedFile()
  const minDate = patientData?.startDate ? new Date(patientData.startDate) : new Date()
  const maxDate = patientData?.endDate ? new Date(patientData.endDate) : new Date()
  const startDate = new Date(patientData.startDate).toISOString().split('T')[0]
  const endDate = new Date(patientData.endDate).toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(() => {
    const storedDate = localStorage.getItem('selectedDate')
    if (storedDate) {
      return new Date(storedDate)
    } else {
      return minDate
    }
<<<<<<< HEAD
  })
  const [isSpinning, setIsSpinning] = useState(false)
  const [isDateFiltered, setIsDateFiltered] = useState(false)
=======
  });
  const [isSpinning, setIsSpinning] = useState(false);
  const [isDateFiltered, setIsDateFiltered] = useState(false);
  const { showToast, renderToasts } = useToast();
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
  // const [denoiseEnabled, setdenoiseEnabled] = useState(() => {
  //   const storedDenoiseEnabled = localStorage.getItem('denoiseEnabled');
  //   return storedDenoiseEnabled === 'true';
  // });
  const [timestampFormat, setTimestampFormat] = useState(() => {
    const storedTimeFormat = localStorage.getItem('timestampFormat')
    return storedTimeFormat === 'true'
  })
  const [isFilterApplied, setIsFilterApplied] = useState(() => {
    const storedFilterState = localStorage.getItem('isFilterApplied')
    return storedFilterState === 'true'
  })
  const [processedEcgList, setProcessedEcgList] = useState([])
  const [missingCount, setMissingCount] = useState(0)
  const [duplicateCount, setDuplicateCount] = useState(0)
  const [totalcount, setTotalCount] = useState(0)
  const itemsPerPage = isDesktop ? 30 : 10
  const totalItems = processedEcgList.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)

  useEffect(() => {
    getHighestBlockNumber(allEcgList)
    const storedPage = localStorage.getItem('currentPage')
    if (storedPage) {
      setCurrentPage(parseInt(storedPage, 10))
    }
    if (!isFilterApplied) {
      setEcgList([...allEcgList])
      localStorage.setItem('EcgList', JSON.stringify(allEcgList))
    }
    const savedFormat = localStorage.getItem('timestampFormat')
    if (savedFormat !== null) {
      setTimestampFormat(savedFormat === 'true')
    }
    // const savedEcgFormat = localStorage.getItem("denoiseEnabled");
<<<<<<< HEAD
    if (denoiseEnabled != denoiseEnabledFlag) {
      setDenoiseEnabledFlag((prev) => !prev)
      handleDenoised()
=======
    if(denoiseEnabled != denoiseEnabledFlag) {
      const nextDenoiseValue = denoiseEnabled;
      setDenoiseEnabledFlag(prev => !prev)
      handleDenoised(nextDenoiseValue)
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
    }
    // if (savedEcgFormat !== null) {
    //   setDenoiseEnabled(savedEcgFormat === "true");
    // }
    if (AllpatientData) {
      localStorage.setItem('patientData', JSON.stringify(AllpatientData))
      setpatientData(AllpatientData)
    }
    const storedAllEcgList = localStorage.getItem('allEcgList')
    if (!storedAllEcgList || JSON.parse(storedAllEcgList).length === 0) {
      if (EntireEcgData.length > 0) {
        localStorage.setItem('allEcgList', JSON.stringify(EntireEcgData))
        setAllEcgList(EntireEcgData)
      }
    }
  }, [])

  // Extract block number from filename using the filename format
  const extractBlockNumber = (path) => {
    const parts = path.split('/')
    const filename = parts[parts.length - 1]
    const filenameParts = filename.split('-')
    if (filenameParts.length >= 7) {
      const blockNumber = filenameParts[6]
      return !isNaN(blockNumber) ? parseInt(blockNumber) : null
    }
    return null
  }

  const getHighestBlockNumber = (ecgList) => {
    const blockNumbers = ecgList
      .map((path) => extractBlockNumber(path))
      .filter((num) => num !== null)
    return blockNumbers.length > 0 ? Math.max(...blockNumbers) : null
  }

  // Process ECG list to insert missing blocks and identify duplicates
  const processEcgListWithMissingBlocks = (ecgList) => {
    if (!ecgList || ecgList.length === 0) return []
    const blockMap = new Map()
    const blockNumbers = []
    const duplicateBlocks = new Set()
    // First pass: identify unique and duplicate blocks
    ecgList.forEach((path) => {
      const blockNum = extractBlockNumber(path)
      if (blockNum !== null) {
        if (blockMap.has(blockNum)) {
          // This is a duplicate
          duplicateBlocks.add(blockNum)
          // Store an array of paths for this block number
          const paths = blockMap.get(blockNum)
          paths.push(path)
          blockMap.set(blockNum, paths)
        } else {
          // First occurrence of this block
          blockMap.set(blockNum, [path])
          blockNumbers.push(blockNum)
        }
      }
    })
    if (blockNumbers.length === 0)
      return ecgList.map((path, index) => ({
        type: 'real',
        path,
        blockNumber: null,
        displayIndex: index + 1,
        isDuplicate: false,
      }))
    const minBlock = Math.min(...blockNumbers)
    const maxBlock = Math.max(...blockNumbers)
    // Create comprehensive list with real, duplicate, and missing blocks
    const result = []
    for (let i = minBlock; i <= maxBlock; i++) {
      if (blockMap.has(i)) {
        const paths = blockMap.get(i)
        // Add the first occurrence as real
        result.push({
          type: 'real',
          path: paths[0],
          blockNumber: i,
          displayIndex: result.length + 1,
          isDuplicate: false,
        })
        // Add any additional occurrences as duplicates
        if (paths.length > 1) {
          for (let j = 1; j < paths.length; j++) {
            result.push({
              type: 'duplicate',
              path: paths[j],
              blockNumber: i,
              displayIndex: result.length + 1,
              isDuplicate: true,
            })
          }
        }
      } else {
        // Missing block placeholder
        result.push({
          type: 'missing',
          blockNumber: i,
          displayIndex: result.length + 1,
        })
      }
    }
    return result
  }

  const filterEcgByDate = (date, applyFilter = true) => {
    if (applyFilter) {
      const formattedDate = date.toISOString().split('T')[0]
      const filteredStrips = allEcgList.filter((strip) => strip.includes(formattedDate))
      setEcgList([...filteredStrips])
      localStorage.setItem('EcgList', JSON.stringify(filteredStrips))
      localStorage.setItem('selectedDate', date.toISOString())
      setIsFilterApplied(true)
      localStorage.setItem('isFilterApplied', 'true')
    } else {
      setEcgList([...allEcgList])
      localStorage.setItem('EcgList', JSON.stringify(allEcgList))
      localStorage.removeItem('selectedDate')
      setIsFilterApplied(false)
      localStorage.setItem('isFilterApplied', 'false')
    }
  }

  useEffect(() => {
    const highestBlockNumber = getHighestBlockNumber(allEcgList)
    setTotalCount(highestBlockNumber + 1)
  }, [allEcgList])

  useEffect(() => {
    if (isFilterApplied) {
      filterEcgByDate(selectedDate, true)
    }
  }, [selectedDate, allEcgList])

  useEffect(() => {
    const duplicates = processedEcgList.filter((item) => item.type === 'duplicate').length
    const missing = processedEcgList.filter((item) => item.type === 'missing').length
    setDuplicateCount(duplicates)
    setMissingCount(missing)
  }, [processedEcgList])

  useEffect(() => {
    const processed = processEcgListWithMissingBlocks(EcgList)
    setProcessedEcgList(processed)
  }, [EcgList])

  const fetchS3File = async (signedUrl) => {
    try {
      const response = await axios.get(signedUrl, { responseType: 'text' })
      return response
    } catch (error) {
      console.error('Error fetching S3 file:', error)
      throw error
    }
  }

  // fetching ecg file url
  const fetchEcgFileData = async (index, patientId) => {
    const response = await getECGFile({ index, patientId, physicianId })
    if (!response.data) throw new Error(`No data in response for index ${index}`)
    const fileContent = await fetchS3File(response.data.url)
    const ecgValues = fileContent.data
    if (!ecgValues) throw new Error(`Failed to fetch ECG values for index ${index}`)
    return ecgValues
  }

  // Get the real index position in original EcgList
  const getRealIndex = (path) => {
    if (!path) return -1
    return allEcgList.findIndex((item) => item === path)
  }

  const fetchEcgValues = async (path, patientId) => {
    setLoading(true)
    const { addEcgValue, getEcgValue } = useEcgValue()
    const index = getRealIndex(path)
    if (index === -1) {
      console.error('Cannot find real index for path:', path)
      return
    }

    const ecglistSorted = (EcgList) => {
      return EcgList.sort((a, b) => {
        const getNumber = (str) => {
          const match = str.match(/(\d+)-[a-z]+\.txt$/)
          return match ? parseInt(match[1], 10) : 0
        }
        return getNumber(a) - getNumber(b)
      })
    }

    const ecgSource =
      allEcgList.length > 0 ? ecglistSorted(allEcgList) : ecglistSorted(initialEcgList)
    // const ecgSource = allEcgList.length > 0 ? allEcgList : initialEcgList;
    if (!ecgSource || ecgSource.length === 0) {
      console.error('No ECG data available.')
      return
    }
<<<<<<< HEAD
    const batchSize = 3
    const startIndex = Math.max(0, index)
    const endIndex = Math.min(index + batchSize, ecgSource.length)
=======
    const batchSize = 3;
    // const startIndex = Math.max(0, index);
    // const endIndex = Math.min(index + batchSize, ecgSource.length);
    let startIndex;
    let endIndex;

    // If it's the last strip (index is last)
    if (index === ecgSource.length - 1) {
      startIndex = Math.max(0, ecgSource.length - batchSize); // last 3 (or less)
      endIndex = ecgSource.length;
    } else {
      startIndex = index;
      endIndex = Math.min(index + batchSize, ecgSource.length);
    }
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084

    try {
      const cacheKeys = ecgSource.slice(startIndex, endIndex)
      const cachedValues = await Promise.all(cacheKeys.map((key) => getEcgValue(key)))
      if (cachedValues.every((value) => value !== null)) {
        setLoading(false)
        navigate(`/technician/mct/view/graph`, {
<<<<<<< HEAD
          state: {
            newEcgValues: cachedValues,
            patientData,
            newCacheKeys: cacheKeys,
            newEcgList: ecgSource,
            clickedIndex: index,
            timestampFormat,
            denoiseEnabled,
          },
        })
        return
=======
          state: { newEcgValues: cachedValues, patientData, newCacheKeys: cacheKeys, newEcgList: ecgSource, clickedIndex: startIndex, timestampFormat, denoiseEnabled },
        });
        return;
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
      }
      const fetchPromises = cacheKeys.map((key, offsetIndex) =>
        cachedValues[offsetIndex]
          ? null
          : fetchEcgFileData(ecgSource[startIndex + offsetIndex], patientId),
      )
      const fetchedData = await Promise.all(fetchPromises.map((p) => p || Promise.resolve(null)))
      fetchedData.forEach(async (data, offsetIndex) => {
        if (data) await addEcgValue(cacheKeys[offsetIndex], data)
      })
      const finalData = fetchedData.map((data, idx) => data || cachedValues[idx])
      setLoading(false)
      navigate(`/technician/mct/view/graph`, {
<<<<<<< HEAD
        state: {
          newEcgValues: finalData,
          patientData,
          newCacheKeys: cacheKeys,
          newEcgList: ecgSource,
          clickedIndex: index,
          timestampFormat,
          denoiseEnabled,
        },
      })
=======
        state: { newEcgValues: finalData, patientData, newCacheKeys: cacheKeys, newEcgList: ecgSource, clickedIndex: startIndex, timestampFormat, denoiseEnabled },
      });
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
    } catch (error) {
      console.error('Error fetching ECG values:', error)
    }
  }

  // Paginate the processed list (including missing blocks and duplicates)
  // const paginatedProcessedList = processedEcgList.slice(
  //   (currentPage - 1) * itemsPerPage,
  //   currentPage * itemsPerPage
  // );
  // const thirdIndex = Math.ceil(paginatedProcessedList.length / 3);
  // const leftColumn = paginatedProcessedList.slice(0, thirdIndex);
  // const middleColumn = paginatedProcessedList.slice(thirdIndex, 2 * thirdIndex);
  // const rightColumn = paginatedProcessedList.slice(2 * thirdIndex);

  const paginatedProcessedList = processedEcgList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  )

  let leftColumn = []
  let middleColumn = []
  let rightColumn = []

  if (isDesktop) {
    const thirdIndex = Math.ceil(paginatedProcessedList.length / 3)
    leftColumn = paginatedProcessedList.slice(0, thirdIndex)
    middleColumn = paginatedProcessedList.slice(thirdIndex, 2 * thirdIndex)
    rightColumn = paginatedProcessedList.slice(2 * thirdIndex)
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    localStorage.setItem('currentPage', page)
  }

  const toggleDateFilter = (e) => {
    e.stopPropagation()
    if (isFilterApplied) {
      filterEcgByDate(selectedDate, false)
      setIsFilterApplied(false)
      localStorage.setItem('isFilterApplied', 'false')
      setCurrentPage(1)
      localStorage.setItem('currentPage', 1)
    } else {
      filterEcgByDate(selectedDate, true)
    }
  }

  const handleDateChange = (date) => {
    if (date >= minDate && date <= maxDate) {
      setSelectedDate(date)
      filterEcgByDate(date, true)
      setIsDateFiltered(false)
      setCurrentPage(1)
      localStorage.setItem('currentPage', 1)
    }
  }

<<<<<<< HEAD
  const handleDenoised = async () => {
=======
  const handleDenoised = async(denoiseValue) => {
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
    try {
      let allEcgData = []
      const response = await getECGList({
        studyId: patientData.studyId,
        patientId: patientData.patientId,
        physicianId: patientData.physicianId,
        filter: patientData.startDate,
        studyType: patientData.studyType,
<<<<<<< HEAD
        denoisedFile: denoiseEnabled,
      })
      if (response.data && Array.isArray(response.data)) {
        allEcgData = response.data
      }
      await clearDBBasedOnPath()
      setAllEcgList(allEcgData)
      setEcgList(allEcgData)
      setCurrentPage(1)
      localStorage.setItem('currentPage', 1)
      localStorage.setItem('EcgList', JSON.stringify(allEcgData))
      localStorage.setItem('allEcgList', JSON.stringify(allEcgData))
=======
        denoisedFile: denoiseValue,
      });
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          allEcgData = response.data;
      } 
      await clearDBBasedOnPath();
      setAllEcgList(allEcgData);
      setEcgList(allEcgData);
      setCurrentPage(1);
      localStorage.setItem("currentPage", 1);
      localStorage.setItem("EcgList", JSON.stringify(allEcgData))
      localStorage.setItem("allEcgList", JSON.stringify(allEcgData))
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
    } catch (error) {
      console.log('error', error)
    }
  }
<<<<<<< HEAD

  const updateHandleDenoise = async () => {
    setDenoiseEnabled((prev) => !prev)
    setDenoiseEnabledFlag((prev) => !prev)
  }

  useEffect(() => {
    if (denoiseEnabled === denoiseEnabledFlag) {
      handleDenoised()
    }
  }, [denoiseEnabled && denoiseEnabledFlag])
=======
 
  const updateHandleDenoise = async () => {
    const nextDenoiseValue = !denoiseEnabled;
    const nextDenoiseFlag = !denoiseEnabledFlag;
  
    setDenoiseEnabled(nextDenoiseValue);
    setDenoiseEnabledFlag(nextDenoiseFlag);
  
    await handleDenoised(nextDenoiseValue);
  };
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084

  const handleReload = async () => {
    try {
      const denoisedFile = localStorage.getItem('denoiseEnabled') === 'true'
      let allEcgData = []
      const response = await getECGList({
        studyId: patientData.studyId,
        patientId: patientData.patientId,
        physicianId: patientData.physicianId,
        filter: patientData.startDate,
        studyType: patientData.studyType,
        denoisedFile: denoisedFile ? denoisedFile : false,
      })
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        allEcgData = response.data
      }
      if (allEcgData.length > 0) {
        setAllEcgList(allEcgData)
        setEcgList(allEcgData)
        localStorage.setItem('EcgList', JSON.stringify(allEcgData))
        localStorage.setItem('allEcgList', JSON.stringify(allEcgData))
      }
    } catch (error) {
      console.log('error', error)
    }
  }

  const handleClick = () => {
    setIsSpinning(true)
    handleReload()
    setTimeout(() => {
      setIsSpinning(false)
    }, 500)
  }

  useEffect(() => {
    const intervalId = setInterval(() => {
      handleClick()
    }, 10000)
    return () => clearInterval(intervalId)
  }, [])

  const handleTimeStampFormat = () => {
    const newValue = !timestampFormat
    setTimestampFormat(newValue)
    localStorage.setItem('timestampFormat', newValue.toString())
  }

  const renderEcgItem = (item, index) => {
    if (item.type === 'missing') {
      return (
        <div
          key={`missing-${item.blockNumber}-${index}`}
          className="d-flex justify-content-between align-items-center mb-0 ecglist-box"
          style={{
            padding: '6px',
            borderRadius: '5px',
            backgroundColor: '#ffefef',
          }}
        >
          <span>
            <strong
              style={{ marginRight: '10px', color: '#808080' }}
            >{`${item.displayIndex}.`}</strong>
            <span style={{ color: '#ed2f2f', fontWeight: '600' }}>
              Missing Block ({` ${item.blockNumber} `})
            </span>
          </span>
          <CButton shape="rounded-pill" style={{ cursor: 'pointer', color: '#ffefef' }}>
            View
          </CButton>
        </div>
      )
    }

    if (item.type === 'duplicate') {
      return (
        <div
          key={`duplicate-${item.blockNumber}-${index}`}
          className={`d-flex justify-content-between align-items-center mb-0 ecglist-box`}
          style={{
            padding: '6px',
            borderRadius: '5px',
            cursor: 'pointer',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            fontWeight: '500',
            backgroundColor: '#fffbea',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)'
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          <span>
            <strong style={{ marginRight: '10px', color: '#808080' }}>
              {`${item.displayIndex}.`}
            </strong>
            <span style={{ color: '#d4b106', fontWeight: '600' }}>
              {/* {`${formatTimestamp(item.path)}`} (Duplicate of Block {item.blockNumber}) */}
              {`${formatTimestamp(item.path)}`}
            </span>
          </span>
          {/* Extract the common path portion for comparison */}
          {(() => {
            const getCommonPath = (path) => {
              if (!path) return ''
              const match = path.match(/\/(\d+\/\d+\/[\d-]+-\d+-[a-z]+\.txt)$/)
              return match ? match[1] : path
            }
            const itemCommonPath = getCommonPath(item.path)
            const selectedCommonPath = getCommonPath(selectedFile)
            return (
              itemCommonPath === selectedCommonPath && (
                <div>
                  <CButton
                    onClick={() => {
                      setSelectedFile(null)
                      setSelectedIndex(null)
                    }}
                  >
                    <div className="indicator-icon">
                      <label className="indicator"></label>
                    </div>
                  </CButton>
                </div>
              )
            )
          })()}
          <CButton
            color="secondary"
            shape="rounded-pill"
            onClick={() => {
              setSelectedIndex(getRealIndex(item.path))
              fetchEcgValues(item.path, patientId)
            }}
            style={{ cursor: 'pointer' }}
          >
            View
          </CButton>
        </div>
      )
    }

    const getCommonPath = (path) => {
      if (!path) return ''
      const match = path.match(/\/(\d+\/\d+\/[\d-]+-\d+-[a-z]+\.txt)$/)
      return match ? match[1] : path
    }

    const itemCommonPath = getCommonPath(item.path)
    const selectedCommonPath = getCommonPath(selectedFile)
    const isSelected = itemCommonPath === selectedCommonPath

    return (
      <div
        key={`real-${item.blockNumber || index}-${index}`}
        className={`d-flex justify-content-between align-items-center mb-0 ecglist-box ${
          index % 2 === 0 ? 'even-box' : 'odd-box'
        }`}
        style={{
          padding: '6px',
          borderRadius: '5px',
          cursor: 'pointer',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          fontWeight: '500',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.05)'
          e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        <span>
          <strong style={{ marginRight: '10px', color: '#808080' }}>
            {`${item.displayIndex}.`}
          </strong>
          {`${formatTimestamp(item.path, timestampFormat)}`}
        </span>

        <div className="d-flex align-items-center gap-2">
          {isSelected && (
            <CButton
              onClick={() => {
                setSelectedFile(null)
                setSelectedIndex(null)
              }}
            >
              <div className="indicator-icon">
                <label className="indicator"></label>
              </div>
            </CButton>
          )}
          <CButton
            color="secondary"
            shape="rounded-pill"
            onClick={() => {
              setSelectedIndex(getRealIndex(item.path))
              fetchEcgValues(item.path, patientId)
            }}
            style={{ cursor: 'pointer' }}
          >
            View
          </CButton>
        </div>
      </div>
    )
  }

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          {renderToasts}
          <CCard className="rounded-content-card">
            <CCardHeader>
              <h5>{user}</h5>
            </CCardHeader>
            <CCardBody className="animated-content">
              <CContainer className="w-full">
<<<<<<< HEAD
=======
              <div
                className={`d-flex flex-column flex-md-row ${
                  isDesktop ? 'justify-content-between' : 'justify-content-center'
                } align-items-start align-items-md-center mb-3 ${isDesktop ? '' : 'gap-2'}`}
              >
                {/* First Row - Study Date Info */}
                <div className={`w-100 ${!isDesktop ? 'text-center' : ''}`}>
                  <span className="fw-bold text-secondary" style={{ fontSize: isDesktop ? '16px' : '14px' }}>
                    {isDesktop && 'Study Date:'}
                    <span
                      className={`badge bg-secondary text-white p-2 px-2 rounded ${
                        isDesktop ? 'ms-2' : 'ms-0'
                      }`}
                      style={{ fontSize: isDesktop ? '14px' : '12px' }}
                    >
                      {startDate || 'start Date'}
                    </span>
                    {startDate !== endDate && (
                      <>
                        <ArrowBigRight size={isDesktop ? 20 : 16} />
                        <span
                          className="badge bg-secondary text-white p-2 px-2 rounded"
                          style={{ fontSize: isDesktop ? '14px' : '12px' }}
                        >
                          {endDate || 'End Date'}
                        </span>
                      </>
                    )}
                  </span>

                  <span
                    className="badge p-2 px-2 rounded ms-2"
                    data-tooltip-id="missing-tooltip"
                    data-tooltip-content="Missing count"
                    data-tooltip-place="top"
                    style={{
                      fontSize: isDesktop ? '14px' : '12px',
                      backgroundColor: '#ffefef',
                      color: '#ed2f2f',
                    }}
                  >
                    {missingCount}
                  </span>
                  <Tooltip className="new-tooltip" id="missing-tooltip" />

                  <span
                    className="badge p-2 px-2 rounded ms-2"
                    data-tooltip-id="duplicate-tooltip"
                    data-tooltip-content="Duplicate count"
                    data-tooltip-place="top"
                    style={{
                      fontSize: isDesktop ? '14px' : '12px',
                      backgroundColor: '#faf4dc',
                      color: '#d4b106',
                    }}
                  >
                    {duplicateCount}
                  </span>
                  <Tooltip className="new-tooltip" id="duplicate-tooltip" />

                  <span
                    className="badge p-2 px-2 rounded ms-2"
                    data-tooltip-id="total-tooltip"
                    data-tooltip-content="Total count"
                    data-tooltip-place="top"
                    style={{
                      fontSize: isDesktop ? '14px' : '12px',
                      backgroundColor: '#e1eafa',
                      color: '#1567eb',
                    }}
                  >
                    {totalcount}
                  </span>
                  <Tooltip className="new-tooltip" id="total-tooltip" />
                </div>

                {/* Second Row - Filter & Buttons */}
>>>>>>> 566b72be5d5948f7bafe33ef5dc0ba6ad7aac084
                <div
                  className={`d-flex flex-column flex-md-row ${
                    isDesktop ? 'justify-content-between' : 'justify-content-center'
                  } align-items-start align-items-md-center mb-3 ${isDesktop ? '' : 'gap-2'}`}
                >
                  {/* First Row - Study Date Info */}
                  <div className={`w-100 ${!isDesktop ? 'text-center' : ''}`}>
                    <span
                      className="fw-bold text-secondary"
                      style={{ fontSize: isDesktop ? '16px' : '14px' }}
                    >
                      {isDesktop && 'Study Date:'}
                      <span
                        className={`badge bg-secondary text-white p-2 px-2 rounded ${
                          isDesktop ? 'ms-2' : 'ms-0'
                        }`}
                        style={{ fontSize: isDesktop ? '14px' : '12px' }}
                      >
                        {startDate || 'start Date'}
                      </span>
                      {startDate !== endDate && (
                        <>
                          <ArrowBigRight size={isDesktop ? 20 : 16} />
                          <span
                            className="badge bg-secondary text-white p-2 px-2 rounded"
                            style={{ fontSize: isDesktop ? '14px' : '12px' }}
                          >
                            {endDate || 'End Date'}
                          </span>
                        </>
                      )}
                    </span>

                    <span
                      className="badge p-2 px-2 rounded ms-2"
                      style={{
                        fontSize: isDesktop ? '14px' : '12px',
                        backgroundColor: '#ffefef',
                        color: '#ed2f2f',
                      }}
                    >
                      {missingCount}
                    </span>
                    <Tooltip className="new-tooltip" id="missing-tooltip" />

                    <span
                      className="badge p-2 px-2 rounded ms-2"
                      style={{
                        fontSize: isDesktop ? '14px' : '12px',
                        backgroundColor: '#faf4dc',
                        color: '#d4b106',
                      }}
                    >
                      {duplicateCount}
                    </span>
                    <Tooltip className="new-tooltip" id="duplicate-tooltip" />

                    <span
                      className="badge p-2 px-2 rounded ms-2"
                      style={{
                        fontSize: isDesktop ? '14px' : '12px',
                        backgroundColor: '#e1eafa',
                        color: '#1567eb',
                      }}
                    >
                      {totalcount}
                    </span>
                    <Tooltip className="new-tooltip" id="total-tooltip" />
                  </div>

                  {/* Second Row - Filter & Buttons */}
                  <div
                    className={`d-flex flex-wrap align-items-center w-100 position-relative ${
                      isDesktop ? 'justify-content-md-end gap-2' : 'justify-content-center gap-1'
                    }`}
                  >
                    {selectedFile && (
                      <span
                        className="btn btn-light d-flex align-items-center gap-2"
                        style={{
                          maxHeight: isDesktop ? '38px' : '32px',
                          fontSize: isDesktop ? '14px' : '12px',
                          backgroundColor: '#F5F6F8',
                          color: '#000',
                        }}
                      >
                        <div
                          className="indicator-icon"
                          onClick={() => {
                            setSelectedFile(null)
                            setSelectedIndex(null)
                          }}
                        >
                          <label className="indicator"></label>
                        </div>
                        <span
                          onClick={() => {
                            const basePath = denoiseEnabled
                              ? 'ibeat_reciever/data/MCT_DENOISED/'
                              : 'ibeat_reciever/data/MCT_DECOMPRESSED/'
                            const commonPath = selectedFile.match(
                              /\/(\d+\/\d+\/[\d-]+-\d+-[a-z]+\.txt)$/,
                            )[1]
                            const fullPath = basePath + commonPath
                            fetchEcgValues(fullPath, patientData.patientId)
                          }}
                        >
                          {formatTimestamp(selectedFile)}
                        </span>
                      </span>
                    )}

                    {/* Denoise Switch */}
                    <div
                      className="btn btn-light d-flex align-items-center gap-1"
                      style={{
                        maxHeight: isDesktop ? '38px' : '30px',
                        backgroundColor: '#F5F6F8',
                        color: '#000',
                        fontSize: isDesktop ? '14px' : '12px',
                      }}
                    >
                      <Activity
                        className={isDesktop ? 'me-2 text-secondary' : 'me-1 text-secondary'}
                        size={isDesktop ? 20 : 16}
                      />
                      <label className="switch" style={{ fontSize: isDesktop ? '10px' : '8px' }}>
                        <input
                          type="checkbox"
                          checked={denoiseEnabled}
                          onChange={updateHandleDenoise}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>

                    {/* Timestamp Switch */}
                    <div
                      className="btn btn-light d-flex align-items-center gap-1"
                      style={{
                        maxHeight: isDesktop ? '38px' : '30px',
                        backgroundColor: '#F5F6F8',
                        color: '#000',
                        fontSize: isDesktop ? '14px' : '12px',
                      }}
                    >
                      <Clock
                        className={isDesktop ? 'me-2 text-secondary' : 'me-1 text-secondary'}
                        size={isDesktop ? 20 : 16}
                      />
                      <label className="switch" style={{ fontSize: isDesktop ? '10px' : '8px' }}>
                        <input
                          type="checkbox"
                          checked={timestampFormat}
                          onChange={handleTimeStampFormat}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>

                    {/* Filter Date Button */}
                    <CButton
                      className="btn btn-light d-flex align-items-center gap-1"
                      style={{
                        maxHeight: isDesktop ? '38px' : '30px',
                        backgroundColor: '#F5F6F8',
                        color: '#000',
                        fontSize: isDesktop ? '14px' : '12px',
                      }}
                      color="secondary"
                      onClick={() => setIsDateFiltered(!isDateFiltered)}
                    >
                      {isFilterApplied ? (
                        <div
                          className={isDesktop ? 'indicator-icon me-2' : 'indicator-icon me-0'}
                          onClick={toggleDateFilter}
                        >
                          <label className="indicator"></label>
                        </div>
                      ) : (
                        <CIcon icon={cilCalendar} className="me-2" />
                      )}
                      <span>Filter Date</span>
                    </CButton>

                    {/* Date Picker Dropdown */}
                    {isDateFiltered && (
                      <div
                        style={{
                          position: 'absolute',
                          zIndex: 10,
                          minWidth: '240px',
                          maxWidth: '240px',
                          top: '100%',
                          right: 0,
                        }}
                      >
                        <DatePicker
                          selected={selectedDate}
                          onChange={handleDateChange}
                          minDate={minDate}
                          maxDate={maxDate}
                          inline
                        />
                      </div>
                    )}

                    {/* Refresh Button */}
                    <button
                      type="button"
                      className={`button ${isDesktop ? 'px-3 py-2' : 'px-2 py-1'}`}
                      style={{
                        fontSize: isDesktop ? '1rem' : '0.8rem',
                        lineHeight: isDesktop ? '1.5rem' : '1.2rem',
                      }}
                      onClick={handleClick}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={isDesktop ? '20' : '16'}
                        height={isDesktop ? '20' : '16'}
                        fill="currentColor"
                        className={`bi bi-arrow-repeat ${isSpinning ? 'spin' : ''}`}
                        viewBox="0 0 16 16"
                      >
                        <path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z" />
                        <path
                          fillRule="evenodd"
                          d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5.002 5.002 0 0 0 8 3zM3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9H3.1z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <CTable striped>
                  <CTableBody>
                    {paginatedProcessedList.length === 0 ? (
                      <CTableRow>
                        <CTableDataCell colSpan={3} className="text-center py-3">
                          No data available for the selected date
                        </CTableDataCell>
                      </CTableRow>
                    ) : isDesktop ? (
                      // {leftColumn.length === 0 && middleColumn.length === 0 && rightColumn.length === 0 ? (
                      //   <CTableRow>
                      //     <CTableDataCell colSpan={3} className="text-center py-3">
                      //       No data available for the selected date
                      //     </CTableDataCell>
                      //   </CTableRow>
                      // ) : (
                      <CTableRow>
                        {[leftColumn, middleColumn, rightColumn].map((column, colIndex) => (
                          <CTableDataCell
                            key={colIndex}
                            className="text-left"
                            style={{ verticalAlign: 'top', width: '33.33%', padding: '15px' }}
                          >
                            {column.map((item, index) => {
                              // For missing blocks, display placeholder with red text
                              if (item.type === 'missing') {
                                return (
                                  <div
                                    key={`missing-${item.blockNumber}-${index}`}
                                    className="d-flex justify-content-between align-items-center mb-2 ecglist-box"
                                    style={{
                                      padding: '10px',
                                      borderRadius: '5px',
                                      backgroundColor: '#ffefef',
                                    }}
                                  >
                                    <span>
                                      <strong
                                        style={{ marginRight: '10px', color: '#808080' }}
                                      >{`${item.displayIndex}.`}</strong>
                                      <span style={{ color: '#ed2f2f', fontWeight: '600' }}>
                                        Missing Block ({` ${item.blockNumber} `})
                                      </span>
                                      <CButton
                                        shape="rounded-pill"
                                        style={{ cursor: 'pointer', color: '#ffefef' }}
                                      >
                                        View
                                      </CButton>
                                    </span>
                                    <div style={{ width: '48px' }}></div>
                                  </div>
                                )
                              }
                              // For duplicate ECG files
                              if (item.type === 'duplicate') {
                                return (
                                  <div
                                    key={`duplicate-${item.blockNumber}-${index}`}
                                    className={`d-flex justify-content-between align-items-center mb-2 ecglist-box`}
                                    style={{
                                      padding: '10px',
                                      borderRadius: '5px',
                                      cursor: 'pointer',
                                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                      fontWeight: '500',
                                      backgroundColor: '#fffbea',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.transform = 'scale(1.05)'
                                      e.currentTarget.style.boxShadow =
                                        '0 4px 8px rgba(0, 0, 0, 0.2)'
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.transform = 'scale(1)'
                                      e.currentTarget.style.boxShadow = 'none'
                                    }}
                                  >
                                    <span>
                                      <strong style={{ marginRight: '10px', color: '#808080' }}>
                                        {`${item.displayIndex}.`}
                                      </strong>
                                      <span style={{ color: '#d4b106', fontWeight: '600' }}>
                                        {/* {`${formatTimestamp(item.path)}`} (Duplicate of Block {item.blockNumber}) */}
                                        {`${formatTimestamp(item.path)}`}
                                      </span>
                                    </span>
                                    {/* Extract the common path portion for comparison */}
                                    {(() => {
                                      const getCommonPath = (path) => {
                                        if (!path) return ''
                                        const match = path.match(
                                          /\/(\d+\/\d+\/[\d-]+-\d+-[a-z]+\.txt)$/,
                                        )
                                        return match ? match[1] : path
                                      }
                                      const itemCommonPath = getCommonPath(item.path)
                                      const selectedCommonPath = getCommonPath(selectedFile)
                                      return (
                                        itemCommonPath === selectedCommonPath && (
                                          <div>
                                            <CButton
                                              onClick={() => {
                                                setSelectedFile(null)
                                                setSelectedIndex(null)
                                              }}
                                            >
                                              <div className="indicator-icon">
                                                <label className="indicator"></label>
                                              </div>
                                            </CButton>
                                          </div>
                                        )
                                      )
                                    })()}
                                    <CButton
                                      color="secondary"
                                      shape="rounded-pill"
                                      onClick={() => {
                                        setSelectedIndex(getRealIndex(item.path))
                                        fetchEcgValues(item.path, patientId)
                                      }}
                                      style={{ cursor: 'pointer' }}
                                    >
                                      View
                                    </CButton>
                                  </div>
                                )
                              }
                              // For regular ECG files
                              return (
                                <div
                                  key={`real-${item.blockNumber || index}-${index}`}
                                  className={`d-flex justify-content-between align-items-center mb-2 ecglist-box ${
                                    index % 2 === 0 ? 'even-box' : 'odd-box'
                                  }`}
                                  style={{
                                    padding: '10px',
                                    borderRadius: '5px',
                                    cursor: 'pointer',
                                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                    fontWeight: '500',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.05)'
                                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)'
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'scale(1)'
                                    e.currentTarget.style.boxShadow = 'none'
                                  }}
                                >
                                  <span>
                                    <strong style={{ marginRight: '10px', color: '#808080' }}>
                                      {`${item.displayIndex}.`}
                                    </strong>
                                    {`${formatTimestamp(item.path, timestampFormat)}`}
                                  </span>
                                  {(() => {
                                    const getCommonPath = (path) => {
                                      if (!path) return ''
                                      const match = path.match(
                                        /\/(\d+\/\d+\/[\d-]+-\d+-[a-z]+\.txt)$/,
                                      )
                                      return match ? match[1] : path
                                    }
                                    const itemCommonPath = getCommonPath(item.path)
                                    const selectedCommonPath = getCommonPath(selectedFile)
                                    return (
                                      itemCommonPath === selectedCommonPath && (
                                        <div>
                                          <CButton
                                            onClick={() => {
                                              setSelectedFile(null)
                                              setSelectedIndex(null)
                                            }}
                                          >
                                            <div className="indicator-icon">
                                              <label className="indicator"></label>
                                            </div>
                                          </CButton>
                                        </div>
                                      )
                                    )
                                  })()}
                                  <CButton
                                    color="secondary"
                                    shape="rounded-pill"
                                    onClick={() => {
                                      setSelectedIndex(getRealIndex(item.path))
                                      fetchEcgValues(item.path, patientId)
                                    }}
                                    style={{ cursor: 'pointer' }}
                                  >
                                    View
                                  </CButton>
                                </div>
                              )
                            })}
                          </CTableDataCell>
                        ))}
                      </CTableRow>
                    ) : (
                      // )}
                      paginatedProcessedList.map((item, index) => (
                        <CTableRow key={index}>
                          <CTableDataCell style={{ padding: '6px' }}>
                            {renderEcgItem(item, index)}
                          </CTableDataCell>
                        </CTableRow>
                      ))
                    )}
                  </CTableBody>
                </CTable>
              </CContainer>
              <div className="pagination-container d-flex align-items-center justify-content-between mt-3">
                {/* Left Side: Total Items Information */}
                <div className="pagination-info">{`Page ${currentPage} of ${totalPages}`}</div>

                {/* Right Side: Pagination Controls */}
                <CPagination align="end">
                  <CPaginationItem
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                    style={{ cursor: 'pointer' }}
                  >
                    First
                  </CPaginationItem>
                  <CPaginationItem
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    style={{ cursor: 'pointer' }}
                  >
                    Previous
                  </CPaginationItem>
                  <CPaginationItem
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    style={{ cursor: 'pointer' }}
                  >
                    Next
                  </CPaginationItem>
                  <CPaginationItem
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                    style={{ cursor: 'pointer' }}
                  >
                    Last
                  </CPaginationItem>
                </CPagination>
              </div>
            </CCardBody>
          </CCard>
        </>
      )}
    </>
  )
}

export default EcgList
