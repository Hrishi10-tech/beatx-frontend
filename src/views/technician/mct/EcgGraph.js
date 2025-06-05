import axios from 'axios'
import * as d3 from 'd3'
import { Activity, Clock } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { FaCaretDown } from 'react-icons/fa'
import { VscColorMode } from 'react-icons/vsc'
import { useLocation } from 'react-router-dom'
import { Tooltip } from 'react-tooltip'

import useToast from 'src/utils/toast.js'

import NotificationCriteria from '../../../components/models/technician/NotificationCriteria'
import getEcgFileData from '../../../hooks/useEcgs3'
import useEcgValue from '../../../hooks/useEcgValue'
import { calculateBpm, getECGFile, getECGList, postMDN } from '../../../service/technician'
import { useSelectedFile } from '../../../utils/graphContext'
import { clearDBBasedOnPath } from '../../../utils/indexDB'
import Loader from '../../../utils/pageLoader'
import { formatTimestamp } from '../../../utils/Utility'
import EcgStripModal from './EcgStripModal'
const MdNotification = React.lazy(
  () => import('../../../components/models/technician/MdNotification'),
)

function EcgGraph() {
  const location = useLocation()
  const { newEcgValues, patientData, newCacheKeys, clickedIndex } = location.state || {}
  const [ecgValues, setNewEcgValues] = useState(newEcgValues)
  const [cacheKeys, setNewCacheKeys] = useState(newCacheKeys)
  const [EcgList, setNewEcgList] = useState(() => {
    const storedList = localStorage.getItem('allEcgList')
    try {
      return storedList ? JSON.parse(storedList) : []
    } catch {
      return []
    }
  })
  const {
    selectedFile,
    setSelectedFile,
    setSelectedIndex,
    denoiseEnabled,
    setDenoiseEnabled,
    denoiseEnabledFlag,
  } = useSelectedFile()
  let startIndexecgs = EcgList?.indexOf(cacheKeys[cacheKeys.length - 1])
  const patientId = patientData.patientId
  const physicianId = patientData.physicianId
  const [isLoading, setIsLoading] = useState(false)
  const [startIndexecg, setStartIndexecg] = useState(startIndexecgs) // Current start index for ECG data
  const [firstIndex, setFirstIndex] = useState(clickedIndex)
  const [updatedIndex, setUpdatedIndex] = useState(clickedIndex)
  const [ecgData, setEcgData] = useState(ecgValues)
  const [cacheKeysList, setCacheKeysList] = useState(cacheKeys)
  const [chunkTimes, setChunkTimes] = useState([])
  const [showScrolltopButton, setShowScrolltopButton] = useState(false)
  const [timestampFormat, setTimestampFormat] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)

  const { showToast, renderToasts } = useToast()
  const [IndexedDataSet, setIndexedDataSet] = useState([])
  const [chunkValues, setChunkValues] = useState([])
  const [globalW, setglobalW] = useState(window.innerWidth)
  const [h, setH] = useState(1600)
  const [interval, setinterval] = useState(10)
  const intervalRef = useRef(null)
  intervalRef.current = interval
  const [getEcgColor, setEcgColor] = useState('green')
  const [showGrid, setShowGrid] = useState(1)
  const [mmsValue, setmmsValue] = useState(25)
  const [mmvValue, setmmvValue] = useState(10)
  const [SelectedmmsValue, setSelectedmmsValue] = useState('25mm/s')
  const [SelectedmmvValue, setmmvSelectedmmvValue] = useState('10mm/mV')
  const mmmvArr = [2.5, 5, 10, 15, 20]
  const mmsArr = [15, 20, 25, 35]
  const ecgColors = ['green', 'black']
  const [DropDown, setDropDown] = useState({
    MV: false,
    MS: false,
    Channel: false,
    Date: false,
    Color: false,
    Grid: false,
  })

  const [BottomDiv, setBottomDiv] = useState({
    HRTrendView: false,
    BottomDiv2: false,
    ECGSplitView: false,
  })
  const [showRhythmPopup, setShowRhythmPopup] = useState(false)
  const [currentControl, setcurrentControl] = useState(1)
  const currentControlRef = useRef(null)
  currentControlRef.current = currentControl
  const [LineCount, setLineCount] = useState(0)
  const [invertGraph, setInvertGraph] = useState(0)
  const [GraphStartTime, setGraphStartTime] = useState(0)
  const [ecgArr, setEcgArr] = useState()
  const [mdnEcgValues, setMdnEcgValues] = useState([])
  const [processBpm, setProcessBpm] = useState([])
  const [startSecond, onsetSecond] = useState(null)
  const [endSecond, offsetSecond] = useState(null)
  const [averageBpm, setAverageBpm] = useState(null)
  const [secondsInSplit, setSecondsInSplit] = useState(19.64)
  const [AllMeasurements, setAllMeasurements] = useState([])
  const AllMeasurementsRef = useRef(null)

  AllMeasurementsRef.current = AllMeasurements

  const GraphStartTimeRef = useRef(null)
  GraphStartTimeRef.current = GraphStartTime
  const LineCountRef = useRef(null)
  LineCountRef.current = LineCount
  const svgRef = useRef()
  let svg = d3.select(svgRef.current)
  let xScale = d3.scaleLinear().domain([0, 0]).range([0, 0])
  let yScale = d3.scaleLinear().domain([0, 0]).range([0, 0])
  let clicks = 0
  let clickTimer
  const dblclicktimespan = 300
  let dragStarted = false
  let evtDragStarted = false
  let evtDragMode = ''

  let rythmStarted = false
  let rythmStartX = 0
  let rythmStartY = 0
  let rythmEndX = 0
  let rythmEndY = 0

  let caliperStartX = 0
  let caliperStartY = 0
  let caliperEndX = 0
  let caliperEndY = 0

  const episodeStartTime = useRef(0)
  const episodeEndTime = useRef(0)
  const episodeStarted = useRef(false)
  const episodeStartX = useRef(0)
  const episodeStartY = useRef(0)
  const episodeEndX = useRef(0)
  const episodeEndY = useRef(0)

  const [tagStartX, setTagStartX] = useState(0)
  const [tagStartY, setTagStartY] = useState(0)
  const [tagEndX, setTagEndX] = useState(0)
  const [tagEndY, setTagEndY] = useState(0)
  let stripSelection = false
  const [startOfSplitBox, setStartOfSplitBox] = useState(0)
  const startOfSplitBoxRef = useRef(null)
  startOfSplitBoxRef.current = startOfSplitBox
  const [svgLeft, setsvgLeft] = useState(0)
  const svgLeftRef = useRef(null)
  svgLeftRef.current = svgLeft

  const [svgTop, setsvgTop] = useState(175)
  const svgTopRef = useRef(null)
  svgTopRef.current = svgTop
  const [dimensionsDone, setdimensionsDone] = useState(false)
  const dimensionsDoneRef = useRef(null)
  dimensionsDoneRef.current = dimensionsDone

  const handleModalClose = () => {
    if (showRhythmPopup === true) {
      setShowRhythmPopup(false)
    }
  }

  const [svgScrollTop, setsvgScrollTop] = useState(0)
  const svgScrollTopRef = useRef(null)
  svgScrollTopRef.current = svgScrollTop

  const globalWRef = useRef(null)
  globalWRef.current = globalW
  const heightOfRow = 129
  const sample_rate = 250

  const mmToPx = (mm, dpi = 96) => mm * (dpi / 25.4)

  function ChangeColor() {
    ShowHideDropDown(false, false, false, false, false, false)
  }

  function getAndUpdateInterval(width, splitVisible, localMMSValue) {
    let oneMMperSec = heightOfRow / 20
    let widthOfOneSecond = localMMSValue * oneMMperSec
    let numberOfSecondsInWidth = width / widthOfOneSecond
    let localInterval = numberOfSecondsInWidth

    // If we are in split View, ignore these intervals and a smaller scale
    if (splitVisible === true) {
      localInterval = width / 12
    }
    setinterval(localInterval)
    return localInterval
  }

  function getYatTopOfZone(inputY) {
    return Math.floor(inputY / heightOfRow) * heightOfRow
  }

  // updated denoised function
  const setMainDimensions = async () => {
    const BottomDivWidth =
      document.getElementById('MainSVGContainer')?.clientWidth || window.innerWidth
    // const BottomDivWidth = document.getElementById('MainSVGContainer')?.getBoundingClientRect().width || window.innerWidth
    let w = globalW
    if (BottomDivWidth) {
      w = BottomDivWidth
      setglobalW(w)
    }
    const boundingRect = document.getElementById('mainSVG')?.getBoundingClientRect()
    if (boundingRect) {
      setsvgLeft(boundingRect?.left)
      // setsvgTop(boundingRect.top);
      const mainSVGHeight = boundingRect?.height
      const ecgRightHeightCal = mainSVGHeight + 40 + 70 + 65
      if (ecgRightHeightCal < window.innerHeight && EcgList.length > 3) {
        await fetchNextData()
      }
      if (ecgRightHeightCal < window.innerHeight && EcgList.length != cacheKeysList.length) {
        setShowScrolltopButton(true)
      } else {
        setShowScrolltopButton(false)
      }
    }
    const localInterval = getAndUpdateInterval(w, BottomDiv.ECGSplitView, mmsValue)
    const returnObj = { w: w, localInterval: localInterval }
    setdimensionsDone(true)
    return returnObj
  }

  useEffect(() => {
    if (denoiseEnabled !== denoiseEnabledFlag) {
      updateDenoised()
    }
  }, [])

  const denoiseTriggered = useRef(false)

  const fetchS3File = async (signedUrl) => {
    try {
      const response = await axios.get(signedUrl, { responseType: 'text' })
      return response
    } catch (error) {
      console.error('Error fetching S3 file:', error)
      throw error
    }
  }

  const fetchEcgFileData = async (index, patientId) => {
    const response = await getECGFile({ index, patientId, physicianId })
    if (!response.data) throw new Error(`No data in response for index ${index}`)
    const fileContent = await fetchS3File(response.data.url)
    const ecgValues = fileContent.data
    if (!ecgValues) throw new Error(`Failed to fetch ECG values for index ${index}`)
    return ecgValues
  }

  const getRealIndex = (path) => {
    if (!path) return -1
    return EcgList.findIndex((item) => item === path)
  }

  const fetchEcgValues = async (path, patientId) => {
    const { addEcgValue, getEcgValue } = useEcgValue()
    let index = getRealIndex(path)
    const ecgSource = EcgList.length > 0 ? EcgList : ''

    if (index === -1) {
      if (ecgSource && ecgSource.length > 0) {
        index = 0
      } else {
        showToast('Selected strip is not available for this study.', 'danger')
        setIsLoading(false)
        return
      }
    }

    if (!ecgSource || ecgSource.length === 0) {
      showToast('No ECG data available for this study.', 'danger')
      setIsLoading(false)
      return
    }
    const batchSize = 3
    const startIndex = Math.max(0, index)
    const endIndex = Math.min(index + batchSize, ecgSource.length)

    const ecgContainer = document.getElementById('mainSVG')
    if (ecgContainer) {
      window.scrollTo(0, 50)
    }

    try {
      // setIsLoading(true)
      const cacheKeys = ecgSource.slice(startIndex, endIndex)
      startIndexecgs = EcgList?.indexOf(cacheKeys[cacheKeys.length - 1])
      setStartIndexecg(startIndexecgs)
      const cachedValues = await Promise.all(cacheKeys.map((key) => getEcgValue(key)))
      if (cachedValues.every((value) => value !== null)) {
        setNewCacheKeys(cacheKeys)
        setCacheKeysList(cacheKeys)
        setNewEcgValues(cachedValues)
        setEcgData(cachedValues)
        setUpdatedIndex(index)
        setIsLoading(false)
        return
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
      setNewCacheKeys(cacheKeys)
      setCacheKeysList(cacheKeys)
      setNewEcgValues(finalData)
      setEcgData(finalData)
      setUpdatedIndex(index)
      setIsLoading(false)
    } catch (error) {
      console.error('Error fetching ECG values:', error)
    }
  }

  const extractBlockNumber = (path) => {
    const parts = path.split('/')
    if (parts.length >= 5) {
      const blockNumber = parts[parts.length - 2]
      return !isNaN(blockNumber) ? parseInt(blockNumber) : null
    }
    return null
  }

  const ecglistSorted = (EcgList) => {
    return EcgList.sort((a, b) => {
      const getBlockNumber = (path) => {
        const pathParts = path.split('/')
        const blockNumber = parseInt(pathParts[pathParts.length - 2], 10)
        return isNaN(blockNumber) ? 0 : blockNumber
      }
      return getBlockNumber(a) - getBlockNumber(b)
    })
  }

  const handleDenoised = async (denoised = true) => {
    try {
      setIsLoading(true)
      let allEcgData = []
      const response = await getECGList({
        studyId: patientData.studyId,
        patientId: patientData.patientId,
        physicianId: patientData.physicianId,
        filter: patientData.startDate,
        studyType: patientData.studyType,
        denoisedFile: denoised ? !denoiseEnabled : denoiseEnabled,
      })
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        allEcgData = response.data

        if (denoised) {
          const seenBlocks = new Set()
          allEcgData = allEcgData.filter((path) => {
            const blockNumber = extractBlockNumber(path)
            if (blockNumber !== null && !seenBlocks.has(blockNumber)) {
              seenBlocks.add(blockNumber)
              return true
            }
            return false
          })
        }
      } else {
        showToast('No data found', 'danger')
        setIsLoading(false)
        return
      }
      await clearDBBasedOnPath()
      if (denoised) {
        setDenoiseEnabled((prev) => !prev)
      }
      const ecgSource = allEcgData.length > 0 ? ecglistSorted(allEcgData) : ''
      localStorage.setItem('EcgList', JSON.stringify(ecgSource))
      localStorage.setItem('allEcgList', JSON.stringify(ecgSource))
      denoiseTriggered.current = true
      setNewEcgList(ecgSource)
    } catch (error) {
      console.log('error', error)
    }
  }

  useEffect(() => {
    if (denoiseTriggered.current && EcgList && EcgList.length > 0) {
      try {
        if (selectedFile) {
          const basePath = denoiseEnabled
            ? 'ibeat_reciever/data/MCT_DENOISED/'
            : 'ibeat_reciever/data/MCT_DECOMPRESSED/'
          const pathMatch = selectedFile.match(/\/(\d+\/\d+\/\d+\/[\d-]+-[a-z]+\.txt)$/)
          if (pathMatch) {
            const commonPath = pathMatch[1]
            const fullPath = basePath + commonPath
            const fileIndex = getRealIndex(fullPath)
            if (fileIndex !== -1) {
              fetchEcgValues(EcgList[fileIndex], patientData.patientId)
              setFirstIndex(fileIndex)
            } else {
              fetchEcgValues(EcgList[0], patientData.patientId)
              showToast('Selected strip is not available for this study.', 'danger')
              setFirstIndex(0)
            }
          } else {
            fetchEcgValues(EcgList[0], patientData.patientId)
            showToast('Selected strip is not available for this study.', 'danger')
            setFirstIndex(0)
          }
        } else {
          fetchEcgValues(EcgList[0], patientData.patientId)
          setFirstIndex(0)
        }
        denoiseTriggered.current = false
      } catch (error) {
        console.error('Error in ECG processing:', error)
        showToast('Error processing ECG data.', 'danger')
        denoiseTriggered.current = false
      }
    }
  }, [EcgList])

  const updateDenoised = async () => {
    try {
      await handleDenoised()
    } catch (error) {
      console.log('error', error)
    }
  }

  const decodeData = async () => {
    let combinedProcessedArray = []
    if (!denoiseEnabled) {
      combinedProcessedArray = ecgData?.flatMap((values) =>
        String(values)
          .split(/[\s,]+/)
          .filter((val) => val.trim() !== '')
          .map(Number),
      )
    } else {
      try {
        const parsedDataArray = ecgData.map((item) => {
          const rawData = item
            .toString()
            .replace(/NaN|Infinity|-Infinity/g, 'null')
            .trim()
          return JSON.parse(rawData)
        })
        combinedProcessedArray = parsedDataArray.flatMap(
          (data) => data.denoised_signal?.map(Number) || [],
        )
      } catch (error) {
        console.error('JSON Parsing Error:', error)
      }
    }

    const fileChunkSize = 15000
    const chunkTimes = []
    let chunkStartIndex = 0
    while (chunkStartIndex < combinedProcessedArray.length) {
      const chunkEndIndex = Math.min(chunkStartIndex + fileChunkSize, combinedProcessedArray.length)
      const chunkStartTime = chunkStartIndex / sample_rate
      const chunkEndTime = chunkEndIndex / sample_rate
      chunkTimes.push({ start: chunkStartTime, end: chunkEndTime })
      chunkStartIndex = chunkEndIndex
    }
    setChunkTimes(chunkTimes)
    // Set combined ECG array
    setEcgArr(combinedProcessedArray)
    // Pair values for graphing
    const pairValue = combinedProcessedArray.map((y, index) => [index / sample_rate, y])
    // Initial rendering: Divide data into chunks
    const one_sec = mmToPx(mmsValue)
    const localInterval = globalW / one_sec
    setinterval(localInterval)

    // Chunk size based on interval (speed)
    const chunkSize = localInterval * sample_rate
    const newChunks = []
    let loopcount = 0
    for (let i = 0; i < Math.ceil(pairValue.length / chunkSize); i++) {
      const chunk = pairValue.slice(i * chunkSize, (i + 1) * chunkSize)
      newChunks.push(chunk)
      loopcount++
    }
    // Update state with processed data
    setChunkValues(newChunks)
    setIndexedDataSet(pairValue)
    setH(newChunks.length * heightOfRow) // Adjust SVG height dynamically
  }

  const [filteredStripData, setFilteredStripData] = useState([])

  const getSingleStripData = async () => {
    if (selectedFile) {
      const selectedIndex = cacheKeysList.findIndex((key) => key === selectedFile)
      if (selectedIndex !== -1) {
        const selectedStripData = ecgData[selectedIndex]
        if (!denoiseEnabled) {
          const filteredData = String(selectedStripData)
            .split(/[\s,]+/)
            .filter((val) => val.trim() !== '')
            .map(Number)
          setFilteredStripData(filteredData)
        } else {
          try {
            const parsedData = selectedStripData
              .toString()
              .replace(/NaN|Infinity|-Infinity/g, 'null')
              .trim()
            const parsedJson = JSON.parse(parsedData)
            const filteredData = parsedJson.denoised_signal?.map(Number) || []
            setFilteredStripData(filteredData)
          } catch (error) {
            console.error('JSON Parsing Error:', error)
          }
        }
      }
    }
  }

  const handleStripModal = async () => {
    if (selectedFile) {
      await getSingleStripData()
      setEcgStripModalVisible(!EcgStripModalVisible)
    } else {
      showToast('No strip selected', 'danger')
      return
    }
  }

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
        allEcgData = ecglistSorted(response.data)

        if (denoisedFile) {
          const seenBlocks = new Set()
          allEcgData = allEcgData.filter((path) => {
            const blockNumber = extractBlockNumber(path)
            if (blockNumber !== null && !seenBlocks.has(blockNumber)) {
              seenBlocks.add(blockNumber)
              return true
            }
            return false
          })
        }
      }
      if (allEcgData.length > 0) {
        const ecgSource = allEcgData.length > 0 ? ecglistSorted(allEcgData) : ''
        localStorage.setItem('EcgList', JSON.stringify(ecgSource))
        localStorage.setItem('allEcgList', JSON.stringify(ecgSource))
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

  useEffect(() => {
    window.addEventListener('resize', screenResized)
  }, [])

  const screenResized = (e) => {
    setTimeout(() => {
      changeGraphsAfterResize()
    }, 100)
  }

  function changeGraphsAfterResize() {
    let returnObj = setMainDimensions()

    let newStartTime = GraphStartTimeRef.current
    if (newStartTime != 0) {
      let remainder = newStartTime % returnObj.localInterval
      newStartTime = newStartTime - remainder
      setGraphStartTime(newStartTime)
    }
  }

  async function handleScroll() {
    const scrollTop = window.scrollY
    const isNearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 300
    if (!isLoading) {
      // Fetch previous data when scrolled to the top
      if (scrollTop === 0) {
        setIsLoading(true)
        await fetchPreviousData()
        setIsLoading(false)
      }
      if (isNearBottom) {
        setIsLoading(true)
        await fetchNextData()
        setIsLoading(false)
      }
    }
  }

  const fetchPreviousData = async () => {
    try {
      if (firstIndex === 0) return
      setFirstIndex((prevFirstIndex) => {
        const newIndex = prevFirstIndex - 1
        fetchPreviousEcgData(newIndex)
        setUpdatedIndex(newIndex)
        return newIndex // Return the updated value
      })
    } catch (error) {
      console.error('Failed to fetch data:', error)
    }
  }

  const fetchPreviousEcgData = async (index) => {
    const { addPreviousEcgValue, getEcgValue } = useEcgValue()
    try {
      const storedEcgDataRaw = localStorage.getItem('allEcgList')
      if (!storedEcgDataRaw) {
        console.error('No ECG data found in localStorage')
        return
      }
      const storedEcgData = JSON.parse(storedEcgDataRaw)
      const ecgPath = storedEcgData[index]
      if (!ecgPath) {
        console.error(`No path found at index ${index}`)
        return
      }
      const res = await getEcgFileData([ecgPath], patientId, physicianId)
      await addPreviousEcgValue(ecgPath, res.join(' '))
      setEcgData((prevData) => [...res, ...prevData].flat())
      setCacheKeysList((prevKeys) => [ecgPath, ...prevKeys])
    } catch (error) {
      console.error('Failed to fetch ECG data:', error)
    }
  }

  const fetchNextData = async () => {
    try {
      setStartIndexecg((prevIndex) => {
        const newIndex = prevIndex + 1
        const storedEcgDataRaw = localStorage.getItem('allEcgList')
        if (!storedEcgDataRaw) {
          console.error('No ECG data found in localStorage')
          return prevIndex
        }
        const storedEcgData = JSON.parse(storedEcgDataRaw)
        if (newIndex >= storedEcgData.length) {
          console.log(`No ECG path found at index ${newIndex}`)
          return prevIndex
        }
        fetchEcgData(newIndex)
        return newIndex
      })
    } catch (error) {
      console.error('Failed to fetch data:', error)
    }
  }

  const fetchEcgData = async (index) => {
    const { addEcgValue, getEcgValue } = useEcgValue()
    try {
      const storedEcgDataRaw = localStorage.getItem('allEcgList')
      if (!storedEcgDataRaw) {
        console.error('No ECG data found in localStorage')
        return
      }
      const storedEcgData = JSON.parse(storedEcgDataRaw)
      const ecgPath = storedEcgData[index]
      if (!ecgPath) {
        console.error(`No path found at index ${index}`)
        return
      }
      const res = await getEcgFileData([ecgPath], patientId, physicianId)
      await addEcgValue(ecgPath, res.join(' '))
      setEcgData((prevData) => [...prevData, ...res].flat())
      setCacheKeysList((prevKeys) => [...prevKeys, ecgPath])
    } catch (error) {
      console.error('Failed to fetch ECG data:', error)
    }
  }

  useEffect(() => {
    const svgElement = document.getElementById('mainSVG')
    if (!svgElement) return
    // Debounce the scroll handler
    const debouncedHandleScroll = debounce(handleScroll, 200)
    // Attach the scroll event listener to the svgElement
    window.addEventListener('scroll', debouncedHandleScroll)
    // Cleanup to remove the listener from the svgElement
    return () => {
      window.removeEventListener('scroll', debouncedHandleScroll)
    }
  }, [])
  useEffect(() => {
    window.scrollTo(0, 50)
  }, [])

  const debounce = (func, delay) => {
    let timer
    return (...args) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        func(...args)
      }, delay)
    }
  }

  // mdn selection

  function resetVariables() {
    clearTempStuff()
  }

  function clearTempStuff() {
    d3.selectAll('.clickRect').remove()
    d3.selectAll('.clickPointerRect').remove()
    d3.selectAll('.rythmMarkers').remove()
    d3.selectAll('.annotationTools').remove()
    d3.selectAll('.annoationLabels').remove()
    d3.selectAll('.savedCalipers').remove()
    d3.selectAll('.rythmSelection').remove()
    d3.selectAll('.currentCaliperSplitView').remove()
    setShowMagnifier(false)
    setAverageBpm(null)
  }
  function getSVGx(x) {
    return x - svgLeftRef.current
  }

  function getSVGy(y) {
    return y - svgTopRef.current
  }

  const CurrentTool = {
    Pointer: 1,
    Caliper: 2,
    StripTool: 3,
    invertTool: 4,
    gridTool: 5,
    SplitBox: 6,
    magnifier: 7,
    stripView: 8,
  }

  async function mouseDownOnRhythmStrip(x, y) {
    resetVariables()

    d3.selectAll('.rythmMarkers').remove()
    d3.selectAll('.rythmSelection').remove()

    let arrowBaseFromMainLine = 10
    let arrowTipFromMainLine = 30
    let pixelsFromTop = 0.15 * heightOfRow
    let pixelsFromBottom = heightOfRow - pixelsFromTop

    //grey arrow head
    svg
      .append('defs')
      .append('marker')
      .attr('class', 'rythmMarkers')
      .attr('id', 'greyarrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 6)
      .attr('refY', 0)
      .attr('markerWidth', 4)
      .attr('markerHeight', 4)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L12,0L0,4')
      .attr('fill', 'grey')

    // Start a new record
    episodeStarted.current = true
    // let lx = x - 3 * (globalW / intervalRef.current);
    let lx = x < 6 * (globalW / intervalRef.current) ? 1 : x - 3 * (globalW / intervalRef.current)
    episodeStartTime.current = timeDifferenceFixedY(0, 0, lx, y) + GraphStartTimeRef.current
    let zone = getZoneFromY(y)
    if (lx < 0) {
      lx = globalW + lx
      zone--
    }
    rythmStartX = lx
    episodeStartX.current = lx
    rythmStartY = zone * heightOfRow
    episodeStartY.current = rythmStartY
    // Start a new record
    rythmStarted = false
    episodeStarted.current = false
    // let rx = x + 3 * (globalW / intervalRef.current)
    let rx = lx + 6 * (globalW / intervalRef.current)
    if (x < 6 * (globalW / intervalRef.current)) {
      rx = 6 * (globalW / intervalRef.current)
      rythmStartX = 0 // adjust rythmStartX to 0
    }

    episodeEndTime.current = timeDifferenceFixedY(0, 0, rx, y) + GraphStartTimeRef.current
    let zoneY = getZoneFromY(y)
    if (rx > globalW) {
      rx = rx - globalW
      zoneY++
    }
    rythmEndY = zoneY * heightOfRow
    rythmEndX = rx

    // Checking if drag is forward or back
    let tagForward = true

    rythmStartX = episodeStartX.current
    rythmStartY =
      Math.floor((episodeStartTime.current - GraphStartTimeRef.current) / interval) * heightOfRow
    if (episodeStartTime.current > GraphStartTimeRef.current) {
      // Make the Start Line
      svg
        .append('line')
        .attr('class', 'rythmMarkers')
        .style('stroke', 'grey')
        .style('stroke-width', 4)
        .attr('x1', rythmStartX)
        .attr('y1', rythmStartY)
        .attr('x2', rythmStartX)
        .attr('y2', rythmStartY + heightOfRow)

      //top right arrow
      svg
        .append('line')
        .attr('class', 'rythmMarkers')
        .attr('x1', rythmStartX + arrowBaseFromMainLine)
        .attr('y1', rythmStartY + pixelsFromTop)
        .attr('x2', rythmStartX + arrowTipFromMainLine)
        .attr('y2', rythmStartY + pixelsFromTop)
        .attr('stroke', 'grey')
        .attr('stroke-width', 3)
        .attr('marker-end', 'url(#greyarrowhead)')

      //bottom right arrow
      svg
        .append('line')
        .attr('class', 'rythmMarkers')
        .attr('x1', rythmStartX + arrowBaseFromMainLine)
        .attr('y1', rythmStartY + pixelsFromBottom)
        .attr('x2', rythmStartX + arrowTipFromMainLine)
        .attr('y2', rythmStartY + pixelsFromBottom)
        .attr('stroke', 'grey')
        .attr('stroke-width', 3)
        .attr('marker-end', 'url(#greyarrowhead)')
    }

    if (episodeEndTime.current < GraphStartTimeRef.current + interval * LineCountRef.current) {
      // Make the End Line
      svg
        .append('line')
        .attr('class', 'rythmMarkers')
        .style('stroke', 'grey')
        .style('stroke-width', 4)
        .attr('x1', rythmEndX)
        .attr('y1', rythmEndY)
        .attr('x2', rythmEndX)
        .attr('y2', rythmEndY + heightOfRow)

      //top left arrow
      svg
        .append('line')
        .attr('class', 'rythmMarkers')
        .attr('x1', rythmEndX - arrowBaseFromMainLine)
        .attr('y1', rythmEndY + pixelsFromTop)
        .attr('x2', rythmEndX - arrowTipFromMainLine)
        .attr('y2', rythmEndY + pixelsFromTop)
        .attr('stroke', 'grey')
        .attr('stroke-width', 3)
        .attr('marker-end', 'url(#greyarrowhead)')

      // bottom left arrow
      svg
        .append('line')
        .attr('class', 'rythmMarkers')
        .attr('x1', rythmEndX - arrowBaseFromMainLine)
        .attr('y1', rythmEndY + pixelsFromBottom)
        .attr('x2', rythmEndX - arrowTipFromMainLine)
        .attr('y2', rythmEndY + pixelsFromBottom)
        .attr('stroke', 'grey')
        .attr('stroke-width', 3)
        .attr('marker-end', 'url(#greyarrowhead)')
    }

    setTagStartX(rythmStartX)
    setTagStartY(rythmStartY)
    setTagEndX(rythmEndX)
    setTagEndY(rythmEndY)
    // Highlight the selection
    for (let li = 0; li < LineCountRef.current; li++) {
      let rx = rythmStartX
      let ry = li * heightOfRow
      let x = GraphStartTimeRef.current + li * interval
      let y = GraphStartTimeRef.current + (li + 1) * interval

      if (x > episodeStartTime.current) {
        rx = 0
      }
      let w = globalWRef.current
      if (episodeEndTime.current < y) {
        w = w - (w - rythmEndX)
      }
      if (episodeStartTime.current > x) {
        w = w - rythmStartX
      }

      const startindexvalue = Math.ceil(episodeStartTime.current * sample_rate)
      const endindexvalue = Math.ceil(episodeEndTime.current * sample_rate)
      const selectedStartSecond = startindexvalue / sample_rate
      const selectedEndSecond = endindexvalue / sample_rate
      onsetSecond(selectedStartSecond)
      offsetSecond(selectedEndSecond)

      const startSecond = Math.max(selectedStartSecond - 2, 0)
      const endSecond = Math.min(startSecond + 10, ecgArr.length / sample_rate)
      const startIndex = Math.floor(startSecond * sample_rate)
      const endIndex = Math.ceil(endSecond * sample_rate)
      const ecgValueForBpm = ecgArr?.slice(startIndex, endIndex + 1)
      if (Array.isArray(ecgValueForBpm) && ecgValueForBpm.length > 0) {
        setProcessBpm(ecgValueForBpm)
      }
      const selectedEcgValues = ecgArr?.slice(startindexvalue, endindexvalue)
      if (selectedEcgValues.length > 0) {
        setMdnEcgValues(selectedEcgValues)
      }
      if (
        (episodeStartTime.current >= x && episodeStartTime.current < y) ||
        (episodeStartTime.current < x && episodeEndTime.current > x)
      ) {
        svg
          .append('rect')
          .attr('class', 'rythmSelection')
          .attr('x', rx)
          .attr('y', ry)
          .attr('width', w)
          .attr('height', heightOfRow)
          .attr('style', 'cursor:move')
          .attr('fill', 'rgba(250, 160, 160,0.4)')
      }
    }
    // }
  }

  useEffect(() => {
    if (processBpm && processBpm.length > 0) {
      const bpmValue = async () => {
        try {
          const res = await calculateBpm({ ecgData: processBpm })
          let rawData
          if (typeof res.data === 'string') {
            rawData = res.data
          } else if (typeof res.data === 'object') {
            rawData = JSON.stringify(res.data)
          } else {
            throw new Error('Unexpected response format')
          }
          const sanitizedData = rawData.replace(/NaN|Infinity|-Infinity/g, 'null')
          const parseData = typeof res.data === 'object' ? res.data : JSON.parse(sanitizedData)
          const data = parseData.beats.flatMap((beats) =>
            beats.blips
              .filter(
                (b) =>
                  ['R'].includes(b.type) &&
                  b.top.x / sample_rate + startSecond >= startSecond &&
                  b.top.x / sample_rate + startSecond <= endSecond,
              )
              .map((blips) => ({
                ...blips,
                bpm: beats.bpm,
              })),
          )
          const averageBpm = data.reduce((a, b) => a + b.bpm, 0) / data.length
          setAverageBpm(averageBpm)
        } catch (error) {
          console.error('Error calculating BPM:', error)
        }
      }

      bpmValue()
    }
  }, [processBpm])

  function mouseDownOnEvent(x, y, mode) {
    resetVariables()

    d3.selectAll('.rythmMarkers').remove()
    d3.selectAll('.rythmSelection').remove()

    let arrowBaseFromMainLine = 10
    let arrowTipFromMainLine = 30
    let pixelsFromTop = 0.15 * heightOfRow
    let pixelsFromBottom = heightOfRow - pixelsFromTop

    if (mode === 'start') {
      d3.selectAll('.evtMarkers').remove()
      // Start a new record
      episodeStarted.current = true
      rythmStartX = x
      episodeStartX.current = x
      episodeStartTime.current = timeDifferenceFixedY(0, 0, x, y) + GraphStartTimeRef.current
      let zone = getZoneFromY(y)
      rythmStartY = zone * heightOfRow
      episodeStartY.current = rythmStartY

      if (episodeEndTime.current > 0 && episodeEndTime.current < episodeStartTime.current) {
        showToast('Invalid selection. Start time should be lesser than End time.', 'danger')
        return false
      }

      svg
        .append('line')
        .attr('class', 'evtMarkers')
        .style('stroke', 'grey')
        .style('stroke-width', 4)
        .attr('x1', rythmStartX)
        .attr('y1', rythmStartY)
        .attr('x2', rythmStartX)
        .attr('y2', rythmStartY + heightOfRow)

      //top right arrow
      svg
        .append('line')
        .attr('class', 'evtMarkers')
        .attr('x1', rythmStartX + arrowBaseFromMainLine)
        .attr('y1', rythmStartY + pixelsFromTop)
        .attr('x2', rythmStartX + arrowTipFromMainLine)
        .attr('y2', rythmStartY + pixelsFromTop)
        .attr('stroke', 'grey')
        .attr('stroke-width', 3)
        .attr('marker-end', 'url(#greyarrowhead)')

      //bottom right arrow
      svg
        .append('line')
        .attr('class', 'evtMarkers')
        .attr('x1', rythmStartX + arrowBaseFromMainLine)
        .attr('y1', rythmStartY + pixelsFromBottom)
        .attr('x2', rythmStartX + arrowTipFromMainLine)
        .attr('y2', rythmStartY + pixelsFromBottom)
        .attr('stroke', 'grey')
        .attr('stroke-width', 3)
        .attr('marker-end', 'url(#greyarrowhead)')

      if (episodeEndTime.current > 0) {
        rythmEndX = episodeEndX.current
        for (let li = 0; li < LineCountRef.current; li++) {
          let rx = rythmStartX
          let ry = li * heightOfRow
          let x = GraphStartTimeRef.current + li * interval
          let y = GraphStartTimeRef.current + (li + 1) * interval
          if (x > episodeStartTime.current) {
            rx = 0
          }
          let w = globalWRef.current
          if (episodeEndTime.current < y) {
            w = w - (w - rythmEndX)
          }
          if (episodeStartTime.current > x) {
            w = w - rythmStartX
          }
          if (
            (episodeStartTime.current > x && episodeStartTime.current < y) ||
            (episodeStartTime.current < x && episodeEndTime.current > x)
          ) {
            svg
              .append('rect')
              .attr('class', 'rythmSelection')
              .attr('x', rx)
              .attr('y', ry)
              .attr('width', w)
              .attr('height', heightOfRow)
              .attr('fill', 'rgba(250, 160, 160,0.4)')
          }
        }
      }
    } else {
      d3.selectAll('.evtEndMarkers').remove()
      // Start a new record
      rythmStarted = false
      episodeStarted.current = false

      episodeEndTime.current = timeDifferenceFixedY(0, 0, x, y) + GraphStartTimeRef.current
      rythmEndX = x
      episodeEndX.current = x
      let zone = getZoneFromY(y)
      rythmEndY = zone * heightOfRow
      episodeEndY.current = rythmEndY

      if (episodeEndTime.current < episodeStartTime.current) {
        // tagForward = false;
        showToast('Invalid selection. End time should be greater than Start time.', 'danger')
        return false
      }

      rythmStartX = episodeStartX.current
      rythmStartY =
        Math.floor((episodeStartTime.current - GraphStartTimeRef.current) / interval) * heightOfRow

      if (episodeEndTime.current < GraphStartTimeRef.current + interval * LineCountRef.current) {
        // Make the End Line
        svg
          .append('line')
          .attr('class', 'evtEndMarkers')
          .style('stroke', 'grey')
          .style('stroke-width', 4)
          .attr('x1', rythmEndX)
          .attr('y1', rythmEndY)
          .attr('x2', rythmEndX)
          .attr('y2', rythmEndY + heightOfRow)

        //top left arrow
        svg
          .append('line')
          .attr('class', 'evtEndMarkers')
          .attr('x1', rythmEndX - arrowBaseFromMainLine)
          .attr('y1', rythmEndY + pixelsFromTop)
          .attr('x2', rythmEndX - arrowTipFromMainLine)
          .attr('y2', rythmEndY + pixelsFromTop)
          .attr('stroke', 'grey')
          .attr('stroke-width', 3)
          .attr('marker-end', 'url(#greyarrowhead)')

        // bottom left arrow
        svg
          .append('line')
          .attr('class', 'evtEndMarkers')
          .attr('x1', rythmEndX - arrowBaseFromMainLine)
          .attr('y1', rythmEndY + pixelsFromBottom)
          .attr('x2', rythmEndX - arrowTipFromMainLine)
          .attr('y2', rythmEndY + pixelsFromBottom)
          .attr('stroke', 'grey')
          .attr('stroke-width', 3)
          .attr('marker-end', 'url(#greyarrowhead)')
      }

      setTagStartX(rythmStartX)
      setTagStartY(rythmStartY)
      setTagEndX(rythmEndX)
      setTagEndY(rythmEndY)

      // Highlight the selection
      for (let li = 0; li < LineCountRef.current; li++) {
        let rx = rythmStartX
        let ry = li * heightOfRow
        let x = GraphStartTimeRef.current + li * interval
        let y = GraphStartTimeRef.current + (li + 1) * interval
        if (x > episodeStartTime.current) {
          rx = 0
        }
        let w = globalWRef.current
        if (episodeEndTime.current < y) {
          w = w - (w - rythmEndX)
        }
        if (episodeStartTime.current > x) {
          w = w - rythmStartX
        }
        if (
          (episodeStartTime.current > x && episodeStartTime.current < y) ||
          (episodeStartTime.current < x && episodeEndTime.current > x)
        ) {
          svg
            .append('rect')
            .attr('class', 'rythmSelection')
            .attr('x', rx)
            .attr('y', ry)
            .attr('width', w)
            .attr('height', heightOfRow)
            .attr('fill', 'rgba(250, 160, 160,0.4)')
        }
      }
    }
  }

  function findTimeForMainMouseCoordinates(x, y) {
    // First convert the x/y into time based on y in first row AND add the start time
    let timeInSeconds =
      timeDifferenceFixedY(0, 0, getSVGx(x), getYatTopOfZone(getSVGy(y))) +
      GraphStartTimeRef.current
    return timeInSeconds
  }

  const MouseDown = (e) => {
    if (currentControlRef.current === CurrentTool.Pointer) {
      let timeInSeconds = findTimeForMainMouseCoordinates(e.pageX, e.pageY)
    } else if (currentControlRef.current === CurrentTool.Caliper) {
      stripSelection = true
      handleHorizontalCaliper(true, getSVGx(e.pageX), getSVGy(e.pageY), false)
    } else if (currentControlRef.current === CurrentTool.StripTool) {
      stripSelection = true
      clicks++

      if (clicks === 1) {
        clickTimer = setTimeout(() => {
          clicks = 0
          mouseDownOnRhythmStrip(getSVGx(e.pageX), getSVGy(e.pageY))
        }, dblclicktimespan)
      }
      if (clicks === 2) {
        // setShowRhythmPopup(false)
        if (episodeStartTime.current > -1) {
          clearTimeout(clickTimer)
          clicks = 0
          let timeInSeconds =
            timeDifferenceFixedY(0, 0, getSVGx(e.pageX), getYatTopOfZone(getSVGy(e.pageY))) +
            GraphStartTimeRef.current
          if (
            timeInSeconds >= episodeStartTime.current &&
            timeInSeconds <= episodeEndTime.current
          ) {
            setTimeout(() => {
              setShowRhythmPopup(true)
              // bpmValue();
            }, 300)
          }
          stripSelection = false
        }
      }
    }
  }

  const MouseUp = (e) => {
    dragStarted = false
    evtDragStarted = false
    if (currentControlRef.current === CurrentTool.Caliper) {
      handleHorizontalCaliper(false, getSVGx(e.pageX), getSVGy(e.pageY), true)
    }

    if (BottomDiv.ECGSplitView) {
      setSplitBoxDragStarted(false)
      setClickPixelsFromLeftOfBox(0)
    }
    // if (currentControlRef.current === CurrentTool.StripTool) {
    stripSelection = false
    // }
  }
  const MouseMove = (e) => {
    if (BottomDiv.ECGSplitView) {
      if (splitBoxDragStartedRef.current) {
        // Since Drag has started, we need to move the box
        let mouseX = getSVGx(e.pageX)
        let mouseY = getSVGy(e.pageY)
        let newXOfStartOfBox = mouseX - clickPixelsFromLeftOfBoxRef.current
        if (newXOfStartOfBox < 0) {
          newXOfStartOfBox = 0
        }
        let zone = Math.floor(mouseY / heightOfRow)
        let startOfThisZone = GraphStartTimeRef.current + zone * interval
        let diffOfBoxFromLeftInSeconds = (newXOfStartOfBox / globalW) * interval
        let newStartOfSplitBox = diffOfBoxFromLeftInSeconds + startOfThisZone
        setStartOfSplitBox(newStartOfSplitBox)
      }
    } else {
      if (currentControlRef.current === CurrentTool.Caliper) {
        if (stripSelection) {
          handleHorizontalCaliper(false, getSVGx(e.pageX), getSVGy(e.pageY), false)
        }
      } else if (currentControlRef.current === CurrentTool.StripTool) {
        if (stripSelection) {
          mouseDownOnRhythmStrip(getSVGx(e.pageX), getSVGy(e.pageY))
        }
      }
    }
    if (currentControlRef.current === CurrentTool.Pointer && evtDragStarted) {
      let timeInSeconds = findTimeForMainMouseCoordinates(e.pageX, e.pageY)
      // let convertedTime = Utility.ConvertSecondsIntoTimeFormat(timeInSeconds)
      if (evtDragMode === 'start') {
        // setEvtStartTime(convertedTime)
      } else {
        // setEvtEndTime(convertedTime)
      }
      mouseDownOnEvent(getSVGx(e.pageX), getSVGy(e.pageY), evtDragMode)
    }
  }

  function changeCurrentControl(newValue) {
    // Before we change the control, lets clear anything drawn
    clearTempStuff()
    setcurrentControl(newValue)
  }

  function ShowHideBottomDiv(p_boolHRTrendView, p_boolBottomDiv2, p_boolECGSplitView) {
    setBottomDiv({
      HRTrendView: p_boolHRTrendView,
      BottomDiv2: p_boolBottomDiv2,
      ECGSplitView: p_boolECGSplitView,
    })
  }

  function timeDifferenceFixedY(startX, startY, endX, endY) {
    if (startY === endY) {
      let pixelDifference = endX - startX
      return (pixelDifference / globalW) * interval
    } else {
      let numberOfRowsBetween = Math.floor((endY - startY) / heightOfRow) - 1
      let pixelDifference = globalW - startX
      pixelDifference = pixelDifference + (endX - 0)
      return (pixelDifference / globalW + numberOfRowsBetween) * interval
    }
    return 0
  }

  function EcgGraphClick() {
    changeCurrentControl(CurrentTool.Pointer)
  }

  function HorizontalCaliperTool() {
    if (currentControl !== CurrentTool.Caliper) {
      changeCurrentControl(CurrentTool.Caliper)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
  }

  function magnifierTool() {
    resetVariables()
    if (currentControl !== CurrentTool.magnifier) {
      changeCurrentControl(CurrentTool.magnifier)
      setShowMagnifier(!showMagnifier)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
  }

  function StripTool() {
    resetVariables()
    if (currentControl !== CurrentTool.StripTool) {
      changeCurrentControl(CurrentTool.StripTool)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
    ShowHideBottomDiv(false, false, false)
  }

  function getSVGx(x) {
    return x - svgLeftRef.current
  }
  function getSVGy(y) {
    return y - svgTopRef.current
  }
  function getZoneFromY(y) {
    return Math.floor(y / heightOfRow)
  }
  function getScrollSVGy(y) {
    return y - svgScrollTopRef.current
  }

  async function handleHorizontalCaliper(start, x, y, finish) {
    d3.selectAll('.currentCaliperSplitView').remove()

    if (start || finish) {
      dragStarted = true
      episodeStarted.current = true
      let lx = x < 6 * (globalW / intervalRef.current) ? 1 : x - 3 * (globalW / intervalRef.current)
      episodeStartTime.current = timeDifferenceFixedY(0, 0, lx, y) + GraphStartTimeRef.current
      let zone = getZoneFromY(y)
      if (lx < 0) {
        lx = globalW + lx
        zone--
      }

      caliperStartX = lx
      episodeStartX.current = lx
      caliperStartY = zone * heightOfRow
      episodeStartY.current = caliperStartY
      episodeStarted.current = false

      let rx = lx + 6 * (globalW / intervalRef.current)
      if (x < 6 * (globalW / intervalRef.current)) {
        rx = 6 * (globalW / intervalRef.current)
        caliperStartX = 0 // adjust rythmStartX to 0
      }

      episodeEndTime.current = timeDifferenceFixedY(0, 0, rx, y) + GraphStartTimeRef.current
      let zoneY = getZoneFromY(y)
      if (rx > globalW) {
        rx = rx - globalW
        zoneY++
      }
      caliperEndY = zoneY * heightOfRow
      caliperEndX = rx

      let pixelDifference = caliperEndX - caliperStartX
      let timeDifference = (pixelDifference / globalW) * secondsInSplit

      drawHorizontalCaliper(
        caliperStartX,
        caliperStartY,
        caliperEndX,
        caliperEndY,
        parseFloat(timeDifference.toFixed(2)),
        finish ? 'Calculating...' : null, // Show "Calculating..." only when finishing
        'currentCaliperSplitView',
      )
      if (finish) {
        // Trigger API call only on mouse release or click
        const startindexvalue = Math.ceil(episodeStartTime.current * sample_rate)
        const endindexvalue = Math.ceil(episodeEndTime.current * sample_rate)
        const caliperStartTimeInSec = startindexvalue / sample_rate
        const caliperEndTimeInSec = endindexvalue / sample_rate
        onsetSecond(caliperStartTimeInSec)
        offsetSecond(caliperEndTimeInSec)

        const startSecond = Math.max(caliperStartTimeInSec - 2, 0)
        const endSecond = Math.min(startSecond + 10, ecgArr.length / sample_rate)

        const startIndex = Math.floor(startSecond * sample_rate)
        const endIndex = Math.ceil(endSecond * sample_rate)
        const ecgValueForBpm = ecgArr?.slice(startIndex, endIndex + 1)

        if (Array.isArray(ecgValueForBpm) && ecgValueForBpm.length > 0) {
          try {
            const res = await calculateBpm({ ecgData: ecgValueForBpm })
            let rawData
            if (typeof res.data === 'string') {
              rawData = res.data
            } else if (typeof res.data === 'object') {
              rawData = JSON.stringify(res.data)
            } else {
              throw new Error('Unexpected response format')
            }
            const sanitizedData = rawData.replace(/NaN|Infinity|-Infinity/g, 'null')
            const parseData = typeof res.data === 'object' ? res.data : JSON.parse(sanitizedData)
            const data = parseData.beats.flatMap((beats) =>
              beats.blips
                .filter(
                  (b) =>
                    ['R'].includes(b.type) &&
                    b.top.x / sample_rate + caliperStartTimeInSec >= caliperStartTimeInSec &&
                    b.top.x / sample_rate + caliperStartTimeInSec <= caliperEndTimeInSec,
                )
                .map((blips) => ({
                  ...blips,
                  bpm: beats.bpm,
                })),
            )
            const averageBpm = data.reduce((a, b) => a + b.bpm, 0) / data.length
            let roundedBPM = Math.round(averageBpm)
            // Redraw the caliper with the actual BPM
            d3.selectAll('.currentCaliperSplitView').remove()
            drawHorizontalCaliper(
              caliperStartX,
              caliperStartY,
              caliperEndX,
              caliperEndY,
              parseFloat(timeDifference.toFixed(2)),
              roundedBPM,
              'currentCaliperSplitView',
            )

            // Store the measurement
            PushMeasurementInArray(
              parseFloat(caliperStartTimeInSec.toFixed(2)),
              parseFloat(timeDifference.toFixed(2)),
              roundedBPM,
            )
          } catch (error) {
            console.error('Error calculating BPM:', error)
          }
        }
      }
    }
  }

  function drawHorizontalCaliper(
    caliperStartX,
    caliperStartY,
    caliperEndX,
    caliperEndY,
    duration,
    bpm = 70,
    className,
  ) {
    if (duration > 6 || duration < 0) {
      //  caliperEndX = caliperStartX + (caliperEndX - caliperStartX) * (6 / duration)
      if (caliperEndX >= globalW) {
        caliperStartX = globalW - (globalW / intervalRef.current) * 6
        caliperEndX = globalW
      }
      duration = 6
    }

    let cpercolor = 'blue'
    let timeDisplayText = duration + ' s'
    let fulldisplayText = timeDisplayText + ', ' + bpm + ' bpm'

    // Create a group for the caliper lines
    let caliperGroup = svg.append('g').attr('class', className)

    // Draw the Start Bar
    caliperGroup
      .append('line')
      .attr('class', className)
      .style('stroke', cpercolor)
      .style('stroke-width', 2)
      .attr('x1', caliperStartX)
      .attr('y1', caliperStartY - -10)
      .attr('x2', caliperStartX)
      .attr('y2', caliperStartY + 40)

    // Draw the End Bar
    caliperGroup
      .append('line')
      .attr('class', className)
      .style('stroke', cpercolor)
      .style('stroke-width', 2)
      .attr('x1', caliperEndX)
      .attr('y1', caliperEndY - -10)
      .attr('x2', caliperEndX)
      .attr('y2', caliperEndY + 40)

    if (caliperStartY === caliperEndY) {
      // If drag is in the same row, draw a line
      caliperGroup
        .append('line')
        .attr('class', className)
        .style('stroke', cpercolor)
        .style('stroke-width', 2)
        .attr('x1', caliperStartX)
        .attr('y1', caliperStartY + 25)
        .attr('x2', caliperEndX)
        .attr('y2', caliperEndY + 25)

      var caliperText = caliperGroup
        .append('text')
        .attr('class', className)
        .text(fulldisplayText)
        .attr('fill', cpercolor)
        .attr('font-size', '12px')
        .attr('x', -1000)
        .attr('y', 0)

      var textWidth = caliperText.node().getComputedTextLength()
      // Append a rect element for the background
      caliperGroup
        .insert('rect', 'text')
        .attr('x', (caliperStartX + caliperEndX - textWidth) / 2 - 2)
        .attr('y', caliperStartY - -5)
        .attr('width', textWidth + 4)
        .attr('height', 16)
        .attr('fill', 'white')

      caliperText
        .attr('x', (caliperStartX + caliperEndX - textWidth) / 2)
        .attr('y', caliperStartY - -17)
    } else {
      // Since the drag is to another line, draw a line to the end of this row
      // First draw a line from start to end of row
      caliperGroup
        .append('line')
        .attr('class', className)
        .style('stroke', cpercolor)
        .style('stroke-width', 2)
        .attr('x1', caliperStartX)
        .attr('y1', caliperStartY + 25)
        .attr('x2', globalW)
        .attr('y2', caliperStartY + 25)

      var caliperTextFirst = caliperGroup
        .append('text')
        .attr('class', className)
        .text(fulldisplayText)
        .attr('fill', cpercolor)
        .attr('font-size', '12px')
        .attr('x', -1000)
        .attr('y', 0)

      var textWidthFirst = caliperTextFirst.node().getComputedTextLength()

      caliperTextFirst
        .attr('x', (caliperStartX + globalW - textWidthFirst) / 2)
        .attr('y', caliperStartY - -17)

      // First draw a line from start of the last row to the end of the caliper
      caliperGroup
        .append('line')
        .attr('class', className)
        .style('stroke', cpercolor)
        .style('stroke-width', 2)
        .attr('x1', 0)
        .attr('y1', caliperEndY + 25)
        .attr('x2', caliperEndX)
        .attr('y2', caliperEndY + 25)

      var caliperTextLast = caliperGroup
        .append('text')
        .attr('class', className)
        .text(fulldisplayText)
        .attr('fill', cpercolor)
        .attr('font-size', '12px')
        .attr('x', -1000)
        .attr('y', 0)

      var textWidthLast = caliperTextLast.node().getComputedTextLength()

      caliperTextLast.attr('x', (0 + caliperEndX - textWidthLast) / 2).attr('y', caliperEndY - -17)

      // Check if there are rows between the two
      if (caliperEndY - caliperStartY > heightOfRow) {
        let numberOfRowsBetween = (caliperEndY - caliperStartY) / heightOfRow - 1
        for (let i = 0; i < numberOfRowsBetween; i++) {
          caliperGroup
            .append('line')
            .attr('class', className)
            .style('stroke', cpercolor)
            .style('stroke-width', 2)
            .attr('x1', 0)
            .attr('y1', caliperStartY + (i + 1) * heightOfRow)
            .attr('x2', globalW)
            .attr('y2', caliperStartY + (i + 1) * heightOfRow)

          var caliperTextMiddle = caliperGroup
            .append('text')
            .attr('class', className)
            .text(fulldisplayText)
            .attr('fill', cpercolor)
            .attr('font-size', '12px')
            .attr('x', -1000)
            .attr('y', 0)

          var textWidthMiddle = caliperTextMiddle.node().getComputedTextLength()

          caliperTextMiddle
            .attr('x', (0 + globalW - textWidthMiddle) / 2)
            .attr('y', caliperStartY + (i + 1) * heightOfRow - 5)
        }
      }
    }
  }

  function PushMeasurementInArray(StartTime, Duration, Beats, BPM) {
    let Measurementobject = {}
    Measurementobject.ID = GenerateUniqueGUID()
    Measurementobject.StartTime = StartTime
    Measurementobject.Duration = Duration
    Measurementobject.Beats = Beats
    Measurementobject.BPM = BPM
    setAllMeasurements([...AllMeasurementsRef.current, Measurementobject])
  }
  function GenerateUniqueGUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0,
        v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })
  }

  function EcgInvert() {
    if (invertGraph === 0) {
      setInvertGraph(1)
    } else {
      setInvertGraph(0)
    }
    if (currentControl !== CurrentTool.invertTool) {
      changeCurrentControl(CurrentTool.invertTool)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
  }
  function ShowHideGrid() {
    if (showGrid === 1) {
      setShowGrid(0)
    } else {
      setShowGrid(1)
    }
    if (currentControl !== CurrentTool.gridTool) {
      changeCurrentControl(CurrentTool.gridTool)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
  }

  useEffect(() => {
    setMainDimensions()
    if (ecgData) {
      decodeData()
    }

    const handleResize = () => {
      setMainDimensions()
    }
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [mmsValue, interval, ecgData])

  const [showAnalysisBox, setShowAnalysisBox] = useState(true)
  const [showMagnifier, setShowMagnifier] = useState(false)
  const [magnifierPosition, setMagnifierPosition] = useState({ x: 0, y: 0 })
  const [hoveredPoint, setHoveredPoint] = useState(null)
  const magnifierSize = 200
  const zoomFactor = 2.5

  // Function to update magnified view
  const updateMagnifiedView = (magnifierGroup) => {
    if (!showMagnifier || !magnifierGroup) return
    magnifierGroup.attr('transform', `translate(${magnifierPosition.x}, ${magnifierPosition.y})`)
    magnifierGroup.selectAll('*').remove()
    // Create a group for clipped content
    const clippedGroup = magnifierGroup.append('g').attr('clip-path', 'url(#magnifier-clip)')
    // Create blur background
    clippedGroup
      .append('circle')
      .attr('r', magnifierSize / 2)
      .attr('fill', 'white')
      .attr('opacity', 0.9)

    // Draw magnified content within the clipped group
    chunkValues.forEach((chunk, i) => {
      if (chunk && chunk.length > 0) {
        const startTime = chunk[0][0]
        const localXScale = d3
          .scaleLinear()
          .domain([startTime, startTime + interval])
          .range([0, globalW])
        const localLineGenerator = d3
          .line()
          .x((d) => (localXScale(d[0]) - magnifierPosition.x) * zoomFactor)
          .y(
            (d) =>
              (yScale(invertGraph === 0 ? d[1] : -d[1]) + heightOfRow * i - magnifierPosition.y) *
              zoomFactor,
          )
          .curve(d3.curveLinear)

        const visibleData = chunk.filter((d) => {
          const x = localXScale(d[0])
          const y = yScale(invertGraph === 0 ? d[1] : -d[1]) + heightOfRow * i
          return (
            Math.abs(x - magnifierPosition.x) < magnifierSize / 2 &&
            Math.abs(y - magnifierPosition.y) < magnifierSize / 2
          )
        })
        if (visibleData.length > 0) {
          // Draw the magnified line within the clipped group
          clippedGroup
            .append('path')
            .data([visibleData])
            .attr('class', `magnified-line-${i}`)
            .attr('d', localLineGenerator)
            .attr('fill', 'none')
            .attr('stroke', getEcgColor)
            .attr('stroke-width', 2)

          // If there's a hovered point in this chunk, highlight it
          if (hoveredPoint && hoveredPoint.chunkIndex === i) {
            const pointX = (localXScale(hoveredPoint.point[0]) - magnifierPosition.x) * zoomFactor
            const pointY =
              (yScale(invertGraph === 0 ? hoveredPoint.point[1] : -hoveredPoint.point[1]) +
                heightOfRow * i -
                magnifierPosition.y) *
              zoomFactor

            clippedGroup
              .append('circle')
              .attr('cx', pointX)
              .attr('cy', pointY)
              .attr('r', 4)
              .attr('fill', 'red')
              .attr('stroke', 'white')
              .attr('stroke-width', 2)
          }
        }
      }
    })
    // Add circle border
    magnifierGroup
      .append('circle')
      .attr('r', magnifierSize / 2)
      .attr('fill', 'none')
      .attr('stroke', '#666')
      .attr('stroke-width', 1)
  }

  // Function to find closest data point
  const findClosestPoint = (mouseX, mouseY) => {
    let closestPoint = null
    let minDistance = Infinity
    chunkValues.forEach((chunk, chunkIndex) => {
      if (chunk && chunk.length > 0) {
        const startTime = chunk[0][0]
        const localXScale = d3
          .scaleLinear()
          .domain([startTime, startTime + interval])
          .range([0, globalW])

        chunk.forEach((point) => {
          const x = localXScale(point[0])
          const y = yScale(invertGraph === 0 ? point[1] : -point[1]) + chunkIndex * heightOfRow
          const distance = Math.sqrt(Math.pow(x - mouseX, 2) + Math.pow(y - mouseY, 2))
          if (distance < minDistance && distance < 10) {
            minDistance = distance
            closestPoint = { point, x, y, chunkIndex }
          }
        })
      }
    })
    return closestPoint
  }

  // strip analys from here
  const analyzeStrips = (fileList) => {
    if (!fileList || fileList.length === 0) return { missing: [], duplicates: [] }
    const blockInfos = fileList
      .map((path) => {
        const parts = path.split('/')
        if (parts.length < 7) return null
        const blockNumber = parseInt(parts[parts.length - 2], 10)
        return {
          path,
          blockNumber: blockNumber,
        }
      })
      .filter((item) => item !== null && !isNaN(item.blockNumber))
    blockInfos.sort((a, b) => a.blockNumber - b.blockNumber)
    const missing = []
    for (let i = 1; i < blockInfos.length; i++) {
      const expectedBlock = blockInfos[i - 1].blockNumber + 1
      if (blockInfos[i].blockNumber > expectedBlock) {
        for (let j = expectedBlock; j < blockInfos[i].blockNumber; j++) {
          missing.push(j)
        }
      }
    }
    // Find duplicates
    const duplicates = []
    const seen = new Map()
    blockInfos.forEach((item) => {
      if (seen.has(item.blockNumber)) {
        duplicates.push({
          blockNumber: item.blockNumber,
          paths: [seen.get(item.blockNumber), item.path],
        })
      } else {
        seen.set(item.blockNumber, item.path)
      }
    })
    return { missing, duplicates, blockInfos }
  }

  // Add this to create a legend for the analysis
  const createAnalysisLegend = (svg, analysis) => {
    const { missing, duplicates } = analysis
    if (!showAnalysisBox || (missing.length === 0 && duplicates.length === 0)) return

    // Create a background for the legend
    const legendWidth = 300
    const legendHeight = 80
    const padding = 10

    // Create a group for the entire legend so we can manage it easily
    const legendGroup = svg.append('g').attr('class', 'analysis-legend')

    // Background rectangle
    legendGroup
      .append('rect')
      .attr('x', padding)
      .attr('y', padding)
      .attr('width', legendWidth)
      .attr('height', legendHeight)
      .attr('fill', 'rgba(255, 255, 255, 0.9)')
      .attr('stroke', '#333')
      .attr('stroke-width', 1)
      .attr('rx', 5)

    // Title
    legendGroup
      .append('text')
      .attr('x', padding + 10)
      .attr('y', padding + 20)
      .attr('font-size', '14px')
      .attr('font-weight', 'bold')
      .text('Strip Analysis')

    // Close button (X in a circle)
    const closeButtonRadius = 8
    const closeButtonX = padding + legendWidth - 15
    const closeButtonY = padding + 15

    // Circle background for close button
    legendGroup
      .append('circle')
      .attr('cx', closeButtonX)
      .attr('cy', closeButtonY)
      .attr('r', closeButtonRadius)
      .attr('fill', '#f0f0f0')
      .attr('stroke', '#999')
      .attr('stroke-width', 1)
      .style('cursor', 'pointer')
      .on('click', () => {
        setShowAnalysisBox(false)
        svg.select('.analysis-legend').remove() // Remove the entire legend
      })

    // X inside the circle
    legendGroup
      .append('text')
      .attr('x', closeButtonX)
      .attr('y', closeButtonY + 4) // Adjust vertical position for centering
      .attr('font-size', '12px')
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .style('pointer-events', 'none') // Make text not interfere with click
      .text('×') // × is the multiplication symbol which looks like an X

    // Missing strips info
    if (missing.length > 0) {
      legendGroup
        .append('circle')
        .attr('cx', padding + 15)
        .attr('cy', padding + 40)
        .attr('r', 5)
        .attr('fill', 'red')

      legendGroup
        .append('text')
        .attr('x', padding + 25)
        .attr('y', padding + 44)
        .attr('font-size', '12px')
        .text(`Missing Strips: ${missing.length} (Blocks: ${missing.join(', ')})`)
    }

    // Duplicate strips info
    if (duplicates.length > 0) {
      legendGroup
        .append('circle')
        .attr('cx', padding + 15)
        .attr('cy', padding + 60)
        .attr('r', 5)
        .attr('fill', 'orange')

      const duplicateBlocks = duplicates.map((d) => d.blockNumber).join(', ')
      legendGroup
        .append('text')
        .attr('x', padding + 25)
        .attr('y', padding + 64)
        .attr('font-size', '12px')
        .text(`Duplicate Strips: ${duplicates.length} (Blocks: ${duplicateBlocks})`)
    }
  }

  // Also add a button to restore the analysis box if it's been closed
  const createRestoreButton = (svg) => {
    if (showAnalysisBox) return // Only show restore button when analysis box is hidden

    const buttonWidth = 120
    const buttonHeight = 25
    const buttonX = 10
    const buttonY = 10

    const restoreGroup = svg
      .append('g')
      .attr('class', 'restore-button')
      .style('cursor', 'pointer')
      .on('click', () => {
        setShowAnalysisBox(true)
        svg.select('.restore-button').remove()
        createAnalysisLegend(svg, stripAnalysis) // Recreate the analysis box
      })

    // Button background
    restoreGroup
      .append('rect')
      .attr('x', buttonX)
      .attr('y', buttonY)
      .attr('width', buttonWidth)
      .attr('height', buttonHeight)
      .attr('fill', 'rgba(255, 255, 255, 0.9)')
      .attr('stroke', '#333')
      .attr('stroke-width', 1)
      .attr('rx', 5)

    // Button text
    restoreGroup
      .append('text')
      .attr('x', buttonX + buttonWidth / 2)
      .attr('y', buttonY + buttonHeight / 2 + 4)
      .attr('font-size', '12px')
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .text('Show Strip Analysis')
  }

  const handleScrollTop = async () => {
    await fetchPreviousData()
  }

  const createScrolltopButton = () => {
    const buttonWidth = 35
    const buttonHeight = 35
    const buttonX = globalW - 60
    const buttonY = 10

    const scrolltopbtn = svg
      .append('g')
      .attr('class', 'scrolltop-button')
      .style('cursor', 'pointer')
      .style('opacity', 0.7)
      .on('mouseover', function () {
        d3.select(this)
          .transition()
          .duration(200)
          .style('opacity', 1)
          .select('rect')
          .attr('fill', 'rgba(240, 240, 240, 1)')
      })
      .on('mouseout', function () {
        d3.select(this)
          .transition()
          .duration(200)
          .style('opacity', 0.7)
          .select('rect')
          .attr('fill', 'rgba(255, 255, 255, 0.9)')
      })
      .on('click', () => {
        handleScrollTop(true)
      })

    // Subtle shadow effect
    scrolltopbtn
      .append('rect')
      .attr('x', buttonX)
      .attr('y', buttonY)
      .attr('width', buttonWidth)
      .attr('height', buttonHeight)
      .attr('fill', 'rgba(0,0,0,0.1)')
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('transform', `translate(2, 2)`)

    // Main button background
    scrolltopbtn
      .append('rect')
      .attr('x', buttonX)
      .attr('y', buttonY)
      .attr('width', buttonWidth)
      .attr('height', buttonHeight)
      .attr('fill', 'rgba(255, 255, 255, 0.9)')
      .attr('stroke', '#e0e0e0')
      .attr('stroke-width', 1)
      .attr('rx', 8)
      .attr('ry', 8)

    // Arrow path for a more refined look
    scrolltopbtn
      .append('path')
      .attr(
        'd',
        `M${buttonX + buttonWidth / 2} ${buttonY + 10} 
                 L${buttonX + buttonWidth / 2 - 6} ${buttonY + 20} 
                 L${buttonX + buttonWidth / 2 + 6} ${buttonY + 20} Z`,
      )
      .attr('fill', '#333')
      .attr('stroke', '#333')
      .attr('stroke-width', 1.5)
  }

  useEffect(() => {
    let zone = 0
    let w = globalWRef.current
    let localInterval = intervalRef.current

    let timeInterval = intervalRef.current
    let targetTime = 60
    let rowNo = Math.ceil(targetTime / timeInterval)
    let YVal = (rowNo - 1) * heightOfRow
    let XValSec = targetTime % timeInterval
    let rowWidth = globalWRef.current
    let oneSecPx = rowWidth / timeInterval
    let XVal = XValSec * oneSecPx

    // Handle magnifier movement
    const handleMagnifierMove = (event) => {
      if (!svgRef.current || !showMagnifier) return
      const svgBounds = svgRef.current.getBoundingClientRect()
      const x = event.clientX - svgBounds.left
      const y = event.clientY - svgBounds.top
      setMagnifierPosition({ x, y })
    }

    const svg = d3
      .select(svgRef.current)
      .attr('width', globalW)
      .attr('height', h)
      .attr('clip-path', 'url(#clip)')
      .on('mousedown', MouseDown)
      .on('mouseup', MouseUp)
      .on('mouseenter', (event) => {
        // Add this handler
        if (showMagnifier) {
          handleMagnifierMove(event)
          const point = findClosestPoint(event.offsetX, event.offsetY)
          setHoveredPoint(point)
          updateMagnifiedView() // Call updateMagnifiedView immediately on enter
        }
      })
      .on('mousemove', (event) => {
        MouseMove(event)
        if (showMagnifier) {
          handleMagnifierMove(event)
          const point = findClosestPoint(event.offsetX, event.offsetY)
          setHoveredPoint(point)
          updateMagnifiedView() // Call updateMagnifiedView here too
        }
      })
      .on('mouseleave', () => {
        setHoveredPoint(null)
        if (magnifierGroup) {
          magnifierGroup.selectAll('*').remove() // Clear magnifier on leave
        }
      })
    svg.selectAll('*').remove()
    // Define xScale
    xScale = d3
      .scaleLinear()
      .domain([GraphStartTimeRef.current, GraphStartTimeRef.current + localInterval])
      .range([0, w])

    // Define yScale
    let localYRange = 30000 / mmvValue
    yScale = d3.scaleLinear().domain([-localYRange, localYRange]).range([heightOfRow, 0])

    const generateScaledLine = d3
      .line()
      .x((d, i) => xScale(d[0] - zone * localInterval))
      .y((d, i) => yScale(invertGraph === 0 ? d[1] : -d[1]) + zone * heightOfRow)
      .curve(d3.curveLinear)

    // CHANGE: Create masks for each row OUTSIDE of the showGrid condition
    // Add masks for grid - move this outside of showGrid condition
    svg
      .append('defs')
      .append('mask')
      .attr('id', 'lmask')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', globalW)
      .attr('height', heightOfRow)
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', globalW)
      .attr('height', heightOfRow)
      .attr('fill', '#ccc')

    for (let i = 1; i < chunkValues.length; i++) {
      svg
        .append('defs')
        .append('mask')
        .attr('id', 'lmask' + i)
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', globalW)
        .attr('height', heightOfRow)
        .append('rect')
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', globalW)
        .attr('height', heightOfRow)
        .attr('fill', '#ccc')
    }

    // Add grid pattern (only if showGrid is enabled)
    if (showGrid === 1) {
      svg
        .append('defs')
        .append('pattern')
        .attr('id', 'mainGrid-pattern')
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', heightOfRow * 2)
        .attr('height', heightOfRow)
        .attr('patternUnits', 'userSpaceOnUse')
        .append('image')
        .attr('xlink:href', '/images/Grid3.png')
        .attr('width', heightOfRow * 2)
        .attr('height', heightOfRow)

      svg
        .append('rect')
        .attr('class', 'mainViewGrid')
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', globalW)
        .attr('height', h)
        .attr('fill', 'url(#mainGrid-pattern)')
    }

    // Create magnifier group if enabled
    const magnifierGroup = showMagnifier ? svg.append('g').attr('class', 'magnifier-group') : null
    if (showMagnifier) {
      const defs = svg.append('defs')

      // Add blur filter
      defs
        .append('filter')
        .attr('id', 'blur-filter')
        .append('feGaussianBlur')
        .attr('stdDeviation', 3)

      // Add clipPath for magnifier
      defs
        .append('clipPath')
        .attr('id', 'magnifier-clip')
        .append('circle')
        .attr('r', magnifierSize / 2)
    }
    updateMagnifiedView(magnifierGroup)

    // Draw the lines for each chunk
    chunkValues.forEach((chunk, i) => {
      if (chunk && chunk.length > 0) {
        const startTime = chunk[0][0]
        const chunkEndTime = chunk[chunk.length - 1][0]
        const localXScale = d3
          .scaleLinear()
          .domain([startTime, startTime + interval])
          .range([0, globalW])
        const lineGenerator = d3
          .line()
          .x((d) => localXScale(d[0]))
          .y((d) => yScale(invertGraph === 0 ? d[1] : -d[1]))
          .curve(d3.curveLinear)

        const paddingBetweenSets = 10
        const verticalOffset =
          i *
            (chunkValues.length > 1
              ? chunk.length * heightOfRow + paddingBetweenSets
              : heightOfRow + paddingBetweenSets) +
          heightOfRow * i

        // Check if values have variation or are all the same
        const hasVariation = chunk.some(
          (d, index, array) => index > 0 && Math.abs(d[1] - array[index - 1][1]) > 0.001,
        )

        const path = svg
          .append('path')
          .data([chunk])
          .join('path')
          .attr('class', `mainViewLine line-${i}`)
          .attr('d', lineGenerator)
          .attr('transform', `translate(0, ${heightOfRow * i})`)
          .attr('fill', 'none')
          .attr('stroke', getEcgColor)
          .attr('stroke-width', hasVariation ? 1 : 2)

        // Always apply the mask, regardless of data variation
        if (i === 0) {
          path.attr('mask', 'url(#lmask)')
        } else {
          path.attr('mask', `url(#lmask${i})`)
        }

        // For lines with no variation (flat lines), add a more visible solid line
        if (!hasVariation) {
          // Get the y-value of the flat line
          const flatYValue = yScale(invertGraph === 0 ? chunk[0][1] : -chunk[0][1])
          // Add a solid line to make it more visible
          svg
            .append('line')
            .attr('x1', 0)
            .attr('x2', globalW)
            .attr('y1', flatYValue + heightOfRow * i)
            .attr('y2', flatYValue + heightOfRow * i)
            .attr('stroke', getEcgColor)
            .attr('stroke-width', 0.7)
            .attr('opacity', 0.9)
        }
        // row lines
        svg
          .append('line')
          .attr('x1', 0)
          .attr('x2', globalW)
          .attr('y1', heightOfRow * (i + 1))
          .attr('y2', heightOfRow * (i + 1))
          .attr('stroke', '#c97869')
          .attr('stroke-width', 1)
      }
      const updatelinecount = i
      setLineCount(updatelinecount + 1)
    })

    // Before your forEach, analyze the strips
    const stripAnalysis = analyzeStrips(cacheKeysList)
    // Call this after your createAnalysisLegend function
    // createRestoreButton(svg)
    // Add this right before your forEach loop
    // createAnalysisLegend(svg, stripAnalysis)
    {
      showScrolltopButton && createScrolltopButton()
    }

    chunkTimes.forEach((val, index) => {
      const { start, end } = val
      const targetTime = end
      const rowNo = Math.ceil(targetTime / intervalRef.current)
      const YVal = (rowNo - 1) * heightOfRow
      const XValSec = targetTime % intervalRef.current
      const oneSecPx = globalWRef.current / intervalRef.current
      const XVal = XValSec * oneSecPx
      // const fullFileName = cacheKeysList[index] || '';
      const getCommonPath = (path) => {
        if (!path) return ''
        const match = path.match(/\/(\d+\/\d+\/\d+\/[\d-]+-[a-z]+\.txt)$/)
        return match ? match[1] : path
      }
      const fullFileName = cacheKeysList[index] || ''
      const selectedCommonPath = getCommonPath(selectedFile)
      const fullCommonPath = getCommonPath(fullFileName)
      const pathParts = fullFileName.split('/')
      const fileName = pathParts[pathParts.length - 1]
      const blockNumber = pathParts.length >= 2 ? pathParts[pathParts.length - 2] : null
      const fileNameParts = fileName.split('-')
      // Insert blockNumber at position 6
      if (fileNameParts.length >= 6) {
        fileNameParts.splice(6, 0, blockNumber)
      }
      let timestamp
      if (timestampFormat) {
        // Convert to YYYY/MM/DD HH:MM:SS AM/PM
        const [year, month, day, hourStr, minute, second] = fileNameParts
        const hour = parseInt(hourStr, 10)
        const period = hour >= 12 ? 'PM' : 'AM'
        const hour12 = hour % 12 || 12
        timestamp = `${year}/${month}/${day} ${hour12.toString().padStart(2, '0')}:${minute}:${second} ${period}`
      } else {
        // Keep original format
        timestamp = fileNameParts.slice(0, 6).join('-')
      }
      const number = blockNumber !== null ? `( ${blockNumber} )` : ''
      const formattedTimestamp = `${timestamp} ${number}`
      // const isDuplicate = stripAnalysis.duplicates.some((d) => d.blockNumber === blockNumber)
      const isDuplicate = stripAnalysis.duplicates.some(
        (d) => d.blockNumber == blockNumber || parseInt(d.blockNumber) === parseInt(blockNumber),
      )
      // Determine the color for the timestamp container
      let containerColor = 'white'
      let borderColor = 'black'
      let textColor = 'black'

      if (isDuplicate) {
        containerColor = 'rgba(255, 165, 0, 0.2)' // Light orange for duplicates
        borderColor = 'orange'
      }

      const lineHeight = heightOfRow * 0.6
      const lineCenterY = YVal + (heightOfRow - lineHeight) / 2
      const textWidth = formattedTimestamp.length * 7
      const buttonSize = 8
      const padding = 10
      const containerWidth = textWidth + buttonSize
      const containerHeight = 20
      let containerX
      const svgWidth = globalWRef.current
      if (XVal - containerWidth / 2 < 0) {
        containerX = 10
      } else if (XVal + containerWidth / 2 > svgWidth) {
        containerX = svgWidth - containerWidth - 10
      } else {
        containerX = XVal - containerWidth / 2
      }
      const containerY = lineCenterY - 35

      // Draw the red dashed line first (so it's behind everything)
      svg
        .append('line')
        .attr('x1', XVal)
        .attr('x2', XVal)
        .attr('y1', lineCenterY)
        .attr('y2', lineCenterY + lineHeight)
        .attr('stroke', 'red')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '5,5')

      // Update the container with the new color (this replaces the earlier container)
      svg
        .append('rect')
        .attr('x', containerX)
        .attr('y', containerY)
        .attr('width', containerWidth)
        .attr('height', containerHeight)
        .attr('fill', containerColor)
        .attr('stroke', borderColor)
        .attr('stroke-width', 0.5)
        .attr('rx', 5)

      // Button (circle) on the left
      svg
        .append('circle')
        .attr('cx', containerX + buttonSize / 2 + 7)
        .attr('cy', containerY + containerHeight / 2)
        .attr('r', buttonSize / 2)
        .attr('fill', 'white')
        .attr('stroke', selectedCommonPath === fullCommonPath ? 'green' : '#1c5ded')
        .attr('stroke-width', 4)
        .style('cursor', 'pointer')
        .on('click', () => {
          setSelectedFile((prev) => (getCommonPath(prev) === fullCommonPath ? null : fullFileName))
          setSelectedIndex(updatedIndex + index)
        })

      // Timestamp text (next to button)
      svg
        .append('text')
        .attr('x', containerX + buttonSize + padding + 5) // Position after button
        .attr('y', containerY + 15)
        .attr('stroke', textColor)
        .attr('stroke-width', 0.5)
        .attr('font-size', '12px')
        .attr('text-anchor', 'start') // Align text to the left
        .text(formattedTimestamp)

      // Target time text (below timestamp)
      svg
        .append('text')
        .attr('x', XVal)
        .attr('y', containerY + containerHeight + 12) // Slightly below the container
        .attr('fill', 'red')
        .attr('font-size', '12px')
        .attr('text-anchor', 'middle')
        .text(`Time: ${targetTime.toFixed(2)}s`)

      // If this is a duplicate, add an indicator
      if (isDuplicate) {
        svg
          .append('text')
          .attr('x', containerX + containerWidth - 5)
          .attr('y', containerY - 5)
          .attr('fill', 'orange')
          .attr('font-size', '10px')
          .attr('text-anchor', 'end')
          .text('DUPLICATE')
      }

      // Check if there's a missing strip before this one
      if (index > 0 && blockNumber !== null) {
        const prevPathParts = cacheKeysList[index - 1].split('/')
        const prevBlockNumber =
          prevPathParts.length >= 2 ? parseInt(prevPathParts[prevPathParts.length - 2], 10) : null

        if (prevBlockNumber !== null && parseInt(blockNumber, 10) > prevBlockNumber + 1) {
          // There's a missing block between the previous and current
          const missingBlocks = []
          for (let i = prevBlockNumber + 1; i < parseInt(blockNumber, 10); i++) {
            missingBlocks.push(i)
          }
          svg
            .append('text')
            .attr('x', XVal)
            .attr('y', containerY - 17)
            .attr('fill', 'red')
            .attr('stroke', 'red')
            .attr('stroke-width', 0.5)
            .attr('font-size', '10px')
            .attr('text-anchor', 'middle')
            .text(`Missing: ${missingBlocks.join(', ')}`)

          // Add a red indicator
          svg
            .append('path')
            .attr(
              'd',
              `M${XVal - 10},${containerY - 5} L${XVal},${containerY - 12} L${XVal + 10},${containerY - 5}`,
            )
            .attr('fill', 'red')
        }
      }
    })

    // Cleanup
    return () => {
      if (showMagnifier) {
        svg.on('mouseenter', null)
        svg.on('mousemove', null)
        svg.on('mouseleave', null)
        svg.selectAll('.mainViewLine, .mainViewGrid').attr('filter', null)
      }
    }
  }, [
    chunkValues,
    globalW,
    mmvValue,
    mmsValue,
    interval,
    invertGraph,
    showGrid,
    showMagnifier,
    magnifierPosition,
    selectedFile,
    getEcgColor,
    showAnalysisBox,
    timestampFormat,
  ])

  const ShowHideDropDown = (...args) => {
    setDropDown({
      MV: args[0],
      MS: args[1],
      Channel: args[2],
      Date: args[3],
      Color: args[4],
      Grid: args[5],
    })
  }
  const ChangeAmplitude = () => ShowHideDropDown(false, false, false, false, false, false)
  const ChangeSpeed = () => ShowHideDropDown(false, false, false, false, false, false)

  const [NotificationCriteriaVisible, setNotificationCriteriaVisible] = useState(false)
  const [EcgStripModalVisible, setEcgStripModalVisible] = useState(false)
  const [rhythmAnnotationData, setRhythmAnnotationData] = useState({})
  const handleRhythmSubmit = async (data) => {
    const findings = []
    if (data.selectedCheckbox) findings.push(data.selectedCheckbox)
    if (data.selectedReportOption) findings.push(data.selectedReportOption)

    setRhythmAnnotationData({
      ...data,
      findings, // Add findings array to the rhythm annotation data
    })

    const mdnDatas = {
      patientId: patientData.patientId,
      data: {
        ecg: mdnEcgValues.join(' '),
        bpm: averageBpm,
      },
      preliminaryFindings: data.otherText,
      reportType: data.selectedReportOption,
      startDate: patientData.mdnStartDate,
      endDate: patientData.mdnEndDate,
      findings: findings, // Use findings array
    }

    try {
      const response = await postMDN({ mdnData: mdnDatas })
      clearTempStuff()
      if (response) {
        showToast('MDN sended successfully', 'success')
      }
    } catch (error) {
      // showToast('Error while saving MDN', 'danger')
      console.error('Error while saving MDN:', error.response?.data || error.message)
    }
  }

  const viewNotificationCriteria = () => {
    setNotificationCriteriaVisible(true)
  }

  return (
    <>
      {renderToasts}
      {isLoading && (
        <p
          style={{
            position: 'absolute',
            top: '50%',
            left: '55%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Loader />
        </p>
      )}

      <div className="ecg--main">
        <div className="ecg--right">
          <div className="ecg--right__top">
            <div className="ecg--right__top__controls ecg--right__top__controls__main">
              <div className="ecg--right__top__controls__left">
                <div className="controls--pt1 left_controls_tools">
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="Pointer Tool"
                    data-tooltip-place="bottom"
                    onClick={() => EcgGraphClick()}
                    className={`${currentControl === 1 ? 'active_tool control--open1' : ''}`}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/Vector.svg" alt="cross" className="e-norm" />
                  </a>
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="Horizontal Caliper Tool"
                    data-tooltip-place="bottom"
                    onClick={() => HorizontalCaliperTool()}
                    className={`${currentControl === 2 ? 'active_tool control--open1' : ''}`}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/e2.svg" alt="cross" className="e-norm" />
                  </a>
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="MD-Notification"
                    data-tooltip-place="bottom"
                    onClick={() => StripTool()}
                    className={`${currentControl === 3 ? 'active_tool control--open1' : ''}`}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/md.svg" alt="cross" className="e-norm" />
                  </a>
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="Invert graph"
                    data-tooltip-place="bottom"
                    onClick={() => EcgInvert()}
                    className={`${currentControl === 4 ? 'active_tool control--open1' : ''}`}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/e5.svg" alt="cross" className="e-norm" />
                  </a>
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="Show/Hide Grid"
                    data-tooltip-place="bottom"
                    onClick={() => ShowHideGrid()}
                    className={`${currentControl === 5 ? 'active_tool control--open1' : ''}`}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/Grid.svg" alt="cross" className="e-norm" />
                  </a>
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="Notification Criteria"
                    data-tooltip-place="bottom"
                    onClick={() => setNotificationCriteriaVisible(!NotificationCriteriaVisible)}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/n-criteria.svg" alt="cross" className="e-norm" />
                  </a>
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="Magnifying-Tool"
                    data-tooltip-place="bottom"
                    onClick={() => magnifierTool()}
                    className={`${currentControl === 7 ? 'active_tool control--open1' : ''}`}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/magnifying-glass.svg" alt="cross" className="e-norm" />
                  </a>
                  <a
                    data-tooltip-id="caliper-tooltip"
                    data-tooltip-content="View strip"
                    data-tooltip-place="bottom"
                    onClick={() => handleStripModal()}
                  >
                    <Tooltip className="new-tooltip" id="caliper-tooltip" />
                    <img src="/images/stripview.svg" alt="cross" className="e-norm" />
                  </a>
                </div>
              </div>
              <div className="ecg--right__top__controls__right">
                <div className="controls--pt2">
                  <div>
                    <button
                      type="button"
                      className={`icon-btn px-2 py-2`}
                      style={{
                        fontSize: '1rem',
                        lineHeight: '1.5rem',
                      }}
                      onClick={handleClick}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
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
                  {/* <div
                    className="btn d-flex align-items-center gap-1"
                    style={{ maxHeight: '38px' }}
                  >
                    <Activity
                      className="me-2 text-secondary"
                      size={25}
                      color={denoiseEnabled ? '#0970E8' : '#99C5F1'}
                    />
                    <label className="switch">
                      <input
                        type="checkbox"
                        disabled={isLoading}
                        checked={denoiseEnabled}
                        onChange={() => updateDenoised()}
                      />
                      <span className="slider"></span>
                    </label>
                  </div> */}
                  <button
                    className="icon-btn"
                    onClick={() => updateDenoised()}
                    disabled={isLoading}
                  >
                    <Activity size={24} color={denoiseEnabled ? '#0970E8' : '#99C5F1'} />
                  </button>

                  {/* <div
                    className="btn d-flex align-items-center gap-1"
                    style={{ maxHeight: '38px' }}
                  >
                    <Clock
                      className="me-2 text-secondary"
                      size={25}
                      color={timestampFormat ? '#0970E8' : '#99C5F1'}
                    />
                    <label className="switch">
                      <input
                        type="checkbox"
                        disabled={isLoading}
                        checked={timestampFormat}
                        onChange={() => setTimestampFormat(!timestampFormat)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div> */}
                  <button
                    className="icon-btn"
                    onClick={() => setTimestampFormat(!timestampFormat)}
                    disabled={isLoading}
                  >
                    <Clock size={24} color={timestampFormat ? '#0970E8' : '#99C5F1'} />
                  </button>

                  {/* Ecg-color */}
                  <div className="controls--pt2__ddl drop_down_controls">
                    <Tooltip className="new-tooltip" id="ecgcolor-tooltip" />
                    <a
                      data-tooltip-id="ecgcolor-tooltip"
                      data-tooltip-content="ECG Color"
                      data-tooltip-place="bottom"
                      onClick={() =>
                        ShowHideDropDown(false, false, false, false, !DropDown.Color, false)
                      }
                    >
                      <VscColorMode fontSize="22px" />
                      <span style={{ backgroundColor: `${getEcgColor}` }}></span>
                      <FaCaretDown />
                    </a>
                    {DropDown.Color && (
                      <div className="drop_down_color">
                        {ecgColors.map((ecgColor, idx) => {
                          return (
                            <button
                              key={idx}
                              style={{ backgroundColor: `${ecgColor}` }}
                              onClick={() => {
                                setEcgColor(ecgColor)
                                ChangeColor()
                              }}
                            ></button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                  {/* Gain */}
                  <div className="controls--pt2__ddl">
                    <Tooltip className="new-tooltip" id="gain-tooltip" />
                    <a
                      data-tooltip-id="gain-tooltip"
                      data-tooltip-content="Gain"
                      data-tooltip-place="bottom"
                      onClick={() =>
                        ShowHideDropDown(!DropDown.MV, false, false, false, false, false)
                      }
                    >
                      <svg
                        stroke="currentColor"
                        fill="currentColor"
                        strokeWidth="0"
                        viewBox="0 0 256 256"
                        className="text-xl"
                        height="1.5em"
                        width="1.5em"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128ZM104.49,56.48,116,45V88a12,12,0,0,0,24,0V45l11.51,11.51a12,12,0,0,0,17-17l-32-32a12,12,0,0,0-17,0l-32,32a12,12,0,0,0,17,17Zm47,143L140,211V168a12,12,0,0,0-24,0v43l-11.51-11.52a12,12,0,0,0-17,17l32,32a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Z"></path>
                      </svg>
                      <span>Gain({SelectedmmvValue})</span>
                      <FaCaretDown />
                    </a>
                    {DropDown.MV && (
                      <div className="controls--pt2__ddl__drop custom--scroll">
                        {mmmvArr.map((e) => {
                          return (
                            <a
                              onClick={() => {
                                setmmvValue(e)
                                setmmvSelectedmmvValue(e + 'mm/mV')
                                ChangeAmplitude()
                              }}
                            >
                              {e} mm/mV
                            </a>
                          )
                        })}
                      </div>
                    )}
                  </div>
                  {/* speed */}
                  <div className="controls--pt2__ddl">
                    <Tooltip className="new-tooltip" id="speed-tooltip" />
                    <a
                      data-tooltip-id="speed-tooltip"
                      data-tooltip-content="Speed"
                      data-tooltip-place="bottom"
                      onClick={() =>
                        ShowHideDropDown(false, !DropDown.MS, false, false, false, false)
                      }
                    >
                      <svg
                        stroke="currentColor"
                        fill="currentColor"
                        strokeWidth="0"
                        viewBox="0 0 256 256"
                        className="text-xl"
                        height="1.5em"
                        width="1.5em"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M140,40V216a12,12,0,0,1-24,0V40a12,12,0,0,1,24,0ZM88,116H45l11.52-11.51a12,12,0,0,0-17-17l-32,32a12,12,0,0,0,0,17l32,32a12,12,0,0,0,17-17L45,140H88a12,12,0,0,0,0-24Zm160.49,3.51-32-32a12,12,0,0,0-17,17L211,116H168a12,12,0,0,0,0,24h43l-11.52,11.51a12,12,0,0,0,17,17l32-32A12,12,0,0,0,248.49,119.51Z"></path>
                      </svg>
                      <span>Speed({SelectedmmsValue})</span>
                      <FaCaretDown />
                    </a>
                    {DropDown.MS && (
                      <div className="controls--pt2__ddl__drop custom--scroll">
                        {mmsArr.map((e) => {
                          return (
                            <a
                              onClick={() => {
                                setmmsValue(e)
                                setSelectedmmsValue(e + 'mm/s')
                                ChangeSpeed()
                              }}
                            >
                              {e} mm/s
                            </a>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="clinic-details">
            <div className="cl-left mt-2">
              <div className="info-detail">
                <span className="c-name study-label">Study Id : </span>
                <span className="c-text pntxt study-badge">{patientData?.studyId}</span>
              </div>
              {selectedFile && (
                <div className="info-detail">
                  <span className="c-name study-label">SelectedFile : </span>
                  <span
                    className="c-text pntxt study-badge"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      handleDenoised(false)
                    }}
                  >
                    {formatTimestamp(selectedFile, timestampFormat)}
                  </span>
                </div>
              )}
              {currentControlRef.current === CurrentTool.StripTool && averageBpm && (
                <div className="info-detail">
                  <span className="c-name study-label">Average bpm : </span>
                  <span className="c-text pntxt study-badge">{averageBpm.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="cl-right mt-2">
              <div className="info-detail">
                <span className="c-name study-label">Clinic Name : </span>
                <span className="c-text pntxt study-badge">{patientData?.practiceLocation}</span>
              </div>
              <div className="info-detail">
                <span className="c-name study-label">Physician Name : </span>
                <span className="c-text pntxt study-badge">{patientData?.physicianName}</span>
              </div>
            </div>
          </div>
          <div className="ecg--right__bottom">
            <div className="ecg--right__bottom__in analysis__graph" id="MainSVGContainer">
              <svg id="mainSVG" ref={svgRef} style={{ width: '100%', overflow: 'scroll' }} />
            </div>
          </div>
        </div>
        {/* {showRhythmPopup&&( */}
        <MdNotification
          isVisible={showRhythmPopup}
          onClose={handleModalClose}
          onSubmit={handleRhythmSubmit}
        />
        {/* )} */}
        <NotificationCriteria
          isVisible={NotificationCriteriaVisible}
          onClose={() => setNotificationCriteriaVisible(false)}
          patientId={patientData.patientId}
        />
        <EcgStripModal
          isVisible={EcgStripModalVisible}
          onClose={() => setEcgStripModalVisible(false)}
          cacheKeysList={cacheKeysList}
          entireEcgData={ecgData}
          denoiseEnabled={denoiseEnabled}
          selectedStrip={{
            file: selectedFile,
            ecgData: filteredStripData,
            sampleRate: sample_rate,
            invertGraph,
            mmvValue,
            mmsValue,
            selectedFile,
          }}
        />
      </div>
    </>
  )
}

export default EcgGraph
