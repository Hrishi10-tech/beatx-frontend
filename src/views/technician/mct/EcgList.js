 import { Activity, ArrowBigRight, ArrowBigRightDash, Clock, Divide, RefreshCcw } from 'lucide-react'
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
import { cilCalendar, cilClock } from '@coreui/icons'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Tooltip } from 'react-tooltip'
import Loader from '../../../utils/pageLoader'

const EcgList = () => {
  const user = localStorage.getItem('username')
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false);
  const { EntireEcgData = [], AllpatientData } = location.state || {};
  const [patientData, setpatientData] = useState(() => {
    const storedPatientData = localStorage.getItem("patientData");
    return storedPatientData ? JSON.parse(storedPatientData) : AllpatientData;
  });
  const [allEcgList, setAllEcgList] = useState(() => {
    const storedEcgData = localStorage.getItem("allEcgList");
    return storedEcgData ? JSON.parse(storedEcgData) : EntireEcgData;
  });
  const [EcgList, setEcgList] = useState(() => {
    const storedEcgList = localStorage.getItem("EcgList");
    return storedEcgList ? JSON.parse(storedEcgList) : allEcgList;
  });
  const patientId = patientData.patientId
  const physicianId = patientData.physicianId
  const [currentPage, setCurrentPage] = useState(() => {
    return parseInt(localStorage.getItem("currentPage")) || 1;
  });
  const { selectedFile, setSelectedFile, selectedIndex, setSelectedIndex } = useSelectedFile();
  const minDate = patientData?.startDate ? new Date(patientData.startDate) : new Date();
  const maxDate = patientData?.endDate ? new Date(patientData.endDate) : new Date();
  const startDate = new Date(patientData.startDate).toISOString().split('T')[0]
  const endDate = new Date(patientData.endDate).toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(() => {
    const storedDate = localStorage.getItem("selectedDate");
    if(storedDate) {
      return new Date(storedDate)
    } else {
      return minDate;
    }
  });
  const [isSpinning, setIsSpinning] = useState(false);
  const [isDateFiltered, setIsDateFiltered] = useState(false);
  const [denoiseEnabled, setdenoiseEnabled] = useState(() => {
    const storedDenoiseEnabled = localStorage.getItem('denoiseEnabled');
    return storedDenoiseEnabled === 'true'; 
  });
  const [timestampFormat, setTimestampFormat] = useState(() => {
    const storedTimeFormat = localStorage.getItem('timestampFormat');
    return storedTimeFormat === 'true'; 
  });
  const [isFilterApplied, setIsFilterApplied] = useState(() => {
    const storedFilterState = localStorage.getItem('isFilterApplied');
    return storedFilterState === 'true'; 
  });
  const [processedEcgList, setProcessedEcgList] = useState([]);
  const [missingCount, setMissingCount] = useState(0);
  const [duplicateCount, setDuplicateCount] = useState(0);
  const [totalcount, setTotalCount] = useState(0)
  const itemsPerPage = 30; 
  const totalItems = processedEcgList.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  useEffect(() => {
    getHighestBlockNumber(allEcgList)
    const storedPage = localStorage.getItem("currentPage");
    if (storedPage) {
      setCurrentPage(parseInt(storedPage, 10));
    }
    if (!isFilterApplied) {
      setEcgList([...allEcgList]);
      localStorage.setItem("EcgList", JSON.stringify(allEcgList));
    }
    const savedFormat = localStorage.getItem("timestampFormat");
    if (savedFormat !== null) {
      setTimestampFormat(savedFormat === "true");
    }
    const savedEcgFormat = localStorage.getItem("denoiseEnabled");
    if (savedEcgFormat !== null) {
      setdenoiseEnabled(savedEcgFormat === "true");
    }
    if (AllpatientData) {
      localStorage.setItem("patientData", JSON.stringify(AllpatientData));
      setpatientData(AllpatientData);
    }
    const storedAllEcgList = localStorage.getItem("allEcgList");
    if (!storedAllEcgList || JSON.parse(storedAllEcgList).length === 0) {
      if (EntireEcgData.length > 0) {
        localStorage.setItem("allEcgList", JSON.stringify(EntireEcgData));
        setAllEcgList(EntireEcgData);
      }
    }
  }, []);
  
  // Extract block number from filename using the filename format
  const extractBlockNumber = (path) => {
    const parts = path.split('/');
    const filename = parts[parts.length - 1];
    const filenameParts = filename.split('-');
    if (filenameParts.length >= 7) {
      const blockNumber = filenameParts[6];
      return !isNaN(blockNumber) ? parseInt(blockNumber) : null;
    }
    return null;
  };

  const getHighestBlockNumber = (ecgList) => {
    const blockNumbers = ecgList
      .map(path => extractBlockNumber(path)) 
      .filter(num => num !== null); 
    return blockNumbers.length > 0 ? Math.max(...blockNumbers) : null;
  };

  // Process ECG list to insert missing blocks and identify duplicates
  const processEcgListWithMissingBlocks = (ecgList) => {
    if (!ecgList || ecgList.length === 0) return [];
    const blockMap = new Map();
    const blockNumbers = [];
    const duplicateBlocks = new Set();
    // First pass: identify unique and duplicate blocks
    ecgList.forEach(path => {
      const blockNum = extractBlockNumber(path);
      if (blockNum !== null) {
        if (blockMap.has(blockNum)) {
          // This is a duplicate
          duplicateBlocks.add(blockNum);
          // Store an array of paths for this block number
          const paths = blockMap.get(blockNum);
          paths.push(path);
          blockMap.set(blockNum, paths);
        } else {
          // First occurrence of this block
          blockMap.set(blockNum, [path]);
          blockNumbers.push(blockNum);
        }
      }
    });
    if (blockNumbers.length === 0) return ecgList.map((path, index) => ({ 
      type: 'real', 
      path, 
      blockNumber: null,
      displayIndex: index + 1,
      isDuplicate: false
    }));
    const minBlock = Math.min(...blockNumbers);
    const maxBlock = Math.max(...blockNumbers);
    // Create comprehensive list with real, duplicate, and missing blocks
    const result = [];
    for (let i = minBlock; i <= maxBlock; i++) {
      if (blockMap.has(i)) {
        const paths = blockMap.get(i);
        // Add the first occurrence as real
        result.push({
          type: 'real',
          path: paths[0],
          blockNumber: i,
          displayIndex: result.length + 1,
          isDuplicate: false
        });
        // Add any additional occurrences as duplicates
        if (paths.length > 1) {
          for (let j = 1; j < paths.length; j++) {
            result.push({
              type: 'duplicate',
              path: paths[j],
              blockNumber: i,
              displayIndex: result.length + 1,
              isDuplicate: true
            });
          }
        }
      } else {
        // Missing block placeholder
        result.push({
          type: 'missing',
          blockNumber: i,
          displayIndex: result.length + 1
        });
      }
    }
    return result;
  };

  const filterEcgByDate = (date, applyFilter = true) => {
    if (applyFilter) {
      const formattedDate = date.toISOString().split('T')[0];
      const filteredStrips = allEcgList.filter(strip => strip.includes(formattedDate));
      setEcgList([...filteredStrips]); 
      localStorage.setItem("EcgList", JSON.stringify(filteredStrips));
      localStorage.setItem("selectedDate", date.toISOString());
      setIsFilterApplied(true);
      localStorage.setItem("isFilterApplied", "true");
    } else {
      setEcgList([...allEcgList]);
      localStorage.setItem("EcgList", JSON.stringify(allEcgList));
      localStorage.removeItem("selectedDate"); 
      setIsFilterApplied(false);
      localStorage.setItem("isFilterApplied", "false");
    }
  };

  

  useEffect(() => {
    const highestBlockNumber = getHighestBlockNumber(allEcgList);
    setTotalCount(highestBlockNumber+1)
  }, [allEcgList])
  
  useEffect(() => {
    if (isFilterApplied) {
      filterEcgByDate(selectedDate, true);
    }
  }, [selectedDate, allEcgList]);

  useEffect(() => {
    const duplicates = processedEcgList.filter(item => item.type === 'duplicate').length;
    const missing = processedEcgList.filter(item => item.type === 'missing').length;
    setDuplicateCount(duplicates);
    setMissingCount(missing);
  }, [processedEcgList]);

  useEffect(() => {
    const processed = processEcgListWithMissingBlocks(EcgList);
    setProcessedEcgList(processed);
  }, [EcgList]);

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
    if (!path) return -1;
    return allEcgList.findIndex(item => item === path);
  };

  const fetchEcgValues = async (path, patientId) => {
    setLoading(true);
    const { addEcgValue, getEcgValue } = useEcgValue();
    const index = getRealIndex(path);
    if (index === -1) {
      console.error("Cannot find real index for path:", path);
      return;
    }
    const ecgSource = allEcgList.length > 0 ? allEcgList : initialEcgList;
    if (!ecgSource || ecgSource.length === 0) {
      console.error("No ECG data available.");
      return;
    }
    const batchSize = 3;
    const startIndex = Math.max(0, index);
    const endIndex = Math.min(index + batchSize, ecgSource.length);
    
    try {
      const cacheKeys = ecgSource.slice(startIndex, endIndex);
      const cachedValues = await Promise.all(cacheKeys.map((key) => getEcgValue(key)));
      if (cachedValues.every((value) => value !== null)) {
        setLoading(false);
        navigate(`/technician/mct/view/graph`, {
          state: { ecgValues: cachedValues, patientData, cacheKeys, EcgList: ecgSource, clickedIndex: index, timestampFormat, denoiseEnabled },
        });
        return;
      }
      const fetchPromises = cacheKeys.map((key, offsetIndex) =>
        cachedValues[offsetIndex] ? null : fetchEcgFileData(ecgSource[startIndex + offsetIndex], patientId)
      );
      const fetchedData = await Promise.all(fetchPromises.map((p) => p || Promise.resolve(null)));
      fetchedData.forEach(async (data, offsetIndex) => {
        if (data) await addEcgValue(cacheKeys[offsetIndex], data);
      });
      const finalData = fetchedData.map((data, idx) => data || cachedValues[idx]);
      setLoading(false);
      navigate(`/technician/mct/view/graph`, {
        state: { ecgValues: finalData, patientData, cacheKeys, EcgList: ecgSource, clickedIndex: index, timestampFormat, denoiseEnabled },
      });
    } catch (error) {
      console.error("Error fetching ECG values:", error);
    }
  };

  // Paginate the processed list (including missing blocks and duplicates)
  const paginatedProcessedList = processedEcgList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const thirdIndex = Math.ceil(paginatedProcessedList.length / 3);
  const leftColumn = paginatedProcessedList.slice(0, thirdIndex);
  const middleColumn = paginatedProcessedList.slice(thirdIndex, 2 * thirdIndex);
  const rightColumn = paginatedProcessedList.slice(2 * thirdIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    localStorage.setItem("currentPage", page); 
  };
  
  const toggleDateFilter = (e) => {
    e.stopPropagation();
    if (isFilterApplied) {
      filterEcgByDate(selectedDate, false);
      setIsFilterApplied(false);
      localStorage.setItem("isFilterApplied", "false");
      setCurrentPage(1);
      localStorage.setItem("currentPage", 1);
    } else {
      filterEcgByDate(selectedDate, true);
    }
  };

  const handleDateChange = (date) => {
    if (date >= minDate && date <= maxDate) {
      setSelectedDate(date);
      filterEcgByDate(date, true);
      setIsDateFiltered(false); 
      setCurrentPage(1);
      localStorage.setItem("currentPage", 1);
    }
  };

  const handleDenoised = async() => {
    try {
      const newValue = !denoiseEnabled;
      setdenoiseEnabled(newValue);
      localStorage.setItem("denoiseEnabled", newValue.toString());
      let allEcgData = []; 
      const response = await getECGList({
        studyId: patientData.studyId,
        patientId: patientData.patientId,
        physicianId: patientData.physicianId,
        filter: patientData.startDate, 
        studyType: patientData.studyType,
        denoisedFile: newValue,
      });
      if (response.data && Array.isArray(response.data)) {
          allEcgData = response.data;
      }
      setAllEcgList(allEcgData);
      setEcgList(allEcgData);
      localStorage.setItem("EcgList", JSON.stringify(allEcgData))
      localStorage.setItem("allEcgList", JSON.stringify(allEcgData))
    } catch (error) {
      console.log('error', error)
    }
  }

  const handleReload = async() => {
    try {
      const denoisedFile = localStorage.getItem("denoiseEnabled") === "true";
      let allEcgData = []; 
      const response = await getECGList({
        studyId: patientData.studyId,
        patientId: patientData.patientId,
        physicianId: patientData.physicianId,
        filter: patientData.startDate, 
        studyType: patientData.studyType,
        denoisedFile: denoisedFile ? denoisedFile : false,
      });
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          allEcgData = response.data;
      }
      if (allEcgData.length > 0) {
        setAllEcgList(allEcgData);
        setEcgList(allEcgData);
        localStorage.setItem("EcgList", JSON.stringify(allEcgData))
        localStorage.setItem("allEcgList", JSON.stringify(allEcgData))
      }
    } catch (error) {
      console.log('error', error)
    }
  }

  const handleClick = () => {
    setIsSpinning(true);
    handleReload(); 
    setTimeout(() => {
      setIsSpinning(false);
    }, 500);
  };

  useEffect(() => {
    const intervalId = setInterval(() => {
      handleClick();
    }, 10000);
    return () => clearInterval(intervalId);
  }, []);

  const handleTimeStampFormat = () => {
    const newValue = !timestampFormat;
    setTimestampFormat(newValue);
    localStorage.setItem("timestampFormat", newValue.toString());
  }

  return (
    <>
      {loading ? (<Loader/>) : (
        <>
          <CCard className="rounded-content-card">
            <CCardHeader>
              <h5>{user}</h5>
            </CCardHeader>
            <CCardBody className="animated-content">
              <CContainer className="w-full">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <span className="fw-bold text-secondary" style={{ fontSize: '16px' }}>
                      Study Date: 
                      <span className="badge bg-secondary text-white p-2 px-2 rounded ms-2" style={{ fontSize: "14px" }}>
                        {startDate ? startDate : 'start Date'}
                      </span>
                      {startDate !== endDate && (
                        <>
                          <ArrowBigRight />
                          <span className="badge bg-secondary text-white p-2 px-2 rounded" style={{ fontSize: "14px" }}>
                            {endDate ? endDate : 'End Date'}
                          </span>
                        </>
                      )}
                    </span>
                    <span
                      data-tooltip-id="missing-tooltip"
                      data-tooltip-content="Missing Count"
                      data-tooltip-place="top"
                      className="badge p-2 px-2 rounded ms-2"
                      style={{ fontSize: "14px", backgroundColor: '#ffefef', color: '#ed2f2f' }}
                    >
                      {missingCount}
                    </span>
                    <Tooltip className="new-tooltip" id="missing-tooltip" />

                    <span
                      data-tooltip-id="duplicate-tooltip"
                      data-tooltip-content="Duplicate Count"
                      data-tooltip-place="top"
                      className="badge p-2 px-2 rounded ms-2"
                      style={{ fontSize: "14px", backgroundColor: '#faf4dc', color: '#d4b106' }}
                    >
                      {duplicateCount}
                    </span>
                    <Tooltip className="new-tooltip" id="duplicate-tooltip" />

                    <span
                      data-tooltip-id="total-tooltip"
                      data-tooltip-content="Total Count"
                      data-tooltip-place="top"
                      className="badge p-2 px-2 rounded ms-2"
                      style={{ fontSize: "14px", backgroundColor: '#e1eafa', color: '#1567eb' }}
                    >
                      {totalcount}
                    </span>
                    <Tooltip className="new-tooltip" id="total-tooltip" />
                  </div>
                  {/* Filter Button with Date Picker */}
                  <div className="d-flex position-relative gap-2">
                    {selectedFile && (
                      <span 
                        className="btn btn-light d-flex align-items-center gap-2"
                        style={{ maxHeight: "38px", backgroundColor: '#F5F6F8', color: '#000' }} 
                        color="secondary" 
                      > 
                        {/* <span className='green-circle'
                          onClick={() => { 
                            setSelectedFile(null); 
                            setSelectedIndex(null); 
                          }} 
                        ></span> */}
                        <div className="indicator-icon" 
                          onClick={() => { 
                            setSelectedFile(null); 
                            setSelectedIndex(null); 
                          }}
                        >
                          <label class="indicator"></label>
                        </div>

                        <span
                        onClick={() => {
                          fetchEcgValues(selectedFile, patientData.patientId);
                        }} 
                        >
                        {`${formatTimestamp(selectedFile)}`}
                        </span>
                      </span>
                    )}
                    <div
                      className="btn btn-light d-flex align-items-center gap-1"
                      style={{ maxHeight: "38px", backgroundColor: '#F5F6F8', color: '#000' }}
                      color="secondary"
                    >
                      <Activity className="me-2 text-secondary" size={20}/>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={denoiseEnabled}
                          onChange={() => handleDenoised()}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>
                    <div
                      className="btn btn-light d-flex align-items-center gap-1"
                      style={{ maxHeight: "38px", backgroundColor: '#F5F6F8', color: '#000' }}
                      color="secondary"
                    >
                      <Clock className="me-2 text-secondary" size={20}/>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={timestampFormat}
                          onChange={() => handleTimeStampFormat()}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>
                    <CButton 
                      className="btn btn-light d-flex align-items-center gap-1"
                      style={{ maxHeight: "38px", backgroundColor: '#F5F6F8', color: '#000' }} 
                      color="secondary" 
                      onClick={() => setIsDateFiltered(!isDateFiltered)}
                    > 
                      {isFilterApplied ? (
                        // <span 
                        //   className='green-circle mt-0.5 ms-1'
                        //   onClick={toggleDateFilter}
                        // ></span>
                        <div className="indicator-icon me-2" 
                        onClick={toggleDateFilter}
                        >
                          <label class="indicator"></label>
                        </div>
                      ) : (
                      <CIcon icon={cilCalendar} className="me-2" />
                      )}
                      <span>Filter Date</span>
                      
                    </CButton>
                    {isDateFiltered && (
                      <div 
                        style={{ position: "absolute", zIndex: 10, minWidth: "240px", maxWidth: "240px", top: "100%", right: 0 }}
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
                    <button
                      type="button"
                      className="button"
                      onClick={handleClick}
                      >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        className={`bi bi-arrow-repeat ${isSpinning ? "spin" : ""}`}
                        viewBox="0 0 16 16"
                      >
                        <path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z"/>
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
                    {leftColumn.length === 0 && middleColumn.length === 0 && rightColumn.length === 0 ? (
                      <CTableRow>
                        <CTableDataCell colSpan={3} className="text-center py-3">
                          No data available for the selected date
                        </CTableDataCell>
                      </CTableRow>
                    ) : (
                      <CTableRow>
                        {[leftColumn, middleColumn, rightColumn].map((column, colIndex) => (
                          <CTableDataCell
                            key={colIndex}
                            className="text-left"
                            style={{ verticalAlign: 'top', width: '33.33%', padding: '20px' }}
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
                                      <strong style={{ marginRight: '14px', color: '#808080' }}>{`${item.displayIndex}.`}</strong> 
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
                                );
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
                                      backgroundColor: '#fffbea'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.transform = 'scale(1.05)';
                                      e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.transform = 'scale(1)';
                                      e.currentTarget.style.boxShadow = 'none';
                                    }}
                                  >
                                    <span>
                                      <strong style={{ marginRight: '14px', color: '#808080' }}>
                                        {`${item.displayIndex}.`}
                                      </strong> 
                                      <span style={{ color: '#d4b106', fontWeight: '600' }}>
                                        {/* {`${formatTimestamp(item.path)}`} (Duplicate of Block {item.blockNumber}) */}
                                        {`${formatTimestamp(item.path)}`} 
                                      </span>
                                    </span>
                                    {selectedFile === item.path && (
                                      <div>
                                        <CButton
                                          onClick={() => {
                                            setSelectedFile(null);
                                            setSelectedIndex(null);
                                          }}
                                        >
                                          {/* <span className="green-circle"></span> */}
                                          <div className="indicator-icon" >
                                            <label class="indicator"></label>
                                          </div>
                                        </CButton>
                                      </div>
                                    )}
                                    <CButton
                                      color="secondary"
                                      shape="rounded-pill"
                                      onClick={() => {
                                        setSelectedIndex(getRealIndex(item.path));
                                        fetchEcgValues(item.path, patientId);
                                      }}
                                      style={{ cursor: 'pointer' }}
                                    >
                                      View
                                    </CButton>
                                  </div>
                                );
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
                                    fontWeight: '500'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.05)';
                                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                    e.currentTarget.style.boxShadow = 'none';
                                  }}
                                >
                                  <span>
                                    <strong style={{ marginRight: '14px', color: '#808080' }}>
                                      {`${item.displayIndex}.`}
                                    </strong> 
                                    {`${formatTimestamp(item.path, timestampFormat)}`}
                                  </span>
                                  {selectedFile === item.path && (
                                    <div>
                                      <CButton
                                        onClick={() => {
                                          setSelectedFile(null);
                                          setSelectedIndex(null);
                                        }}
                                      >
                                        {/* <span className="green-circle"></span> */}
                                        <div className="indicator-icon" >
                                          <label class="indicator"></label>
                                        </div>
                                      </CButton>
                                    </div>
                                  )}
                                  <CButton
                                    color="secondary"
                                    shape="rounded-pill"
                                    onClick={() => {
                                      setSelectedIndex(getRealIndex(item.path));
                                      fetchEcgValues(item.path, patientId);
                                    }}
                                    style={{ cursor: 'pointer' }}
                                  >
                                    View
                                  </CButton>
                                </div>
                              );
                            })}
                          </CTableDataCell>
                        ))}
                      </CTableRow>
                    )}
                  </CTableBody>
                </CTable>
              </CContainer>
              <div className="pagination-container d-flex align-items-center justify-content-between mt-3">
                {/* Left Side: Total Items Information */}
                <div className="pagination-info">
                  {`${(currentPage - 1) * itemsPerPage + 1} - ${Math.min(
                    currentPage * itemsPerPage,
                    totalItems,
                  )} of ${totalItems} items`}
                </div>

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
  );
};

export default EcgList
