import { CModal, CModalBody, CModalTitle } from '@coreui/react-pro'
import React, { useEffect, useRef, useState } from 'react'
import { Activity, Fullscreen } from 'lucide-react'
import { VscColorMode } from 'react-icons/vsc'
import { BiPlay, BiPause } from 'react-icons/bi'
import { Tooltip } from 'react-tooltip'
import { FaCaretDown } from 'react-icons/fa'
import { useLocation } from 'react-router-dom'
import useEcgValue from '../../../hooks/useEcgValue'
import { formatTimestamp } from '../../../utils/Utility'
import { clearDBBasedOnPath } from '../../../utils/indexDB'
import { useSelectedFile } from '../../../utils/graphContext'
import { getECGFile, getECGList } from '../../../service/technician'
import useToast from 'src/utils/toast.js'
import * as d3 from 'd3'
import axios from 'axios'

function EcgStripModal({isVisible,onClose,selectedStrip,cacheKeysList,entireEcgData,denoiseEnabled}) {
  const { ecgData, sampleRate, invertGraph, selectedFile } = selectedStrip
  const location = useLocation()
  const { newEcgValues, patientData, newCacheKeys, clickedIndex } = location.state || {}

  const autoScrollIntervalRef = useRef(null)
  const [ecgValues, setNewEcgValues] = useState(newEcgValues)
  const [cacheKeys, setNewCacheKeys] = useState(newCacheKeys)
  const [cacheKeysLists, setCacheKeysList] = useState(cacheKeysList)
  const [DropDown, setDropDown] = useState({
    MV: false,
    MS: false,
    Channel: false,
    Date: false,
    Color: false,
    Grid: false,
  })
  const [EcgList, setNewEcgList] = useState(() => {
    const storedList = localStorage.getItem('allEcgList')
    try {
      return storedList ? JSON.parse(storedList) : []
    } catch {
      return []
    }
  })
  const [isFullPage, setIsFullPage] = useState(false);
  const mmToPx = (mm, dpi = 96) => mm * (dpi / 25.4)
  const physicianId = patientData.physicianId
  const [IndexedDataSet, setIndexedDataSet] = useState([])
  const [finalData, setFinalData] = useState([])
  let startIndexecgs = EcgList?.indexOf(cacheKeys[cacheKeys.length - 1])
  const [startIndexecg, setStartIndexecg] = useState(startIndexecgs)
  const { setDenoiseEnabled, setEcgStripUpdate } = useSelectedFile()
  const [loading, setLoading] = useState(false)
  const [isAutoScrolling, setIsAutoScrolling] = useState(false)
  const [updatedIndex, setUpdatedIndex] = useState(clickedIndex)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [GraphStartTime, setGraphStartTime] = useState(0)
  const [mmvValue, setmmvValue] = useState(10)
  const [graphRendered, setGraphRendered] = useState(true)
  const [currentControl, setcurrentControl] = useState(1)
  const [svgLeft, setsvgLeft] = useState(0)
  const [chunkValues, setChunkValues] = useState([])
  const [globalW, setglobalW] = useState(window.innerWidth)
  const [invertGraphs, setInvertGraph] = useState(0)
  const [SelectedmmvValue, setmmvSelectedmmvValue] = useState('10mm/mV')
  const [SelectedmmsValue, setSelectedmmsValue] = useState('25mm/s')
  const [isLoading, setIsLoading] = useState(false)
  const [getEcgColor, setEcgColor] = useState('green')
  const [data, setData] = useState([])
  const [mmsValue, setmmsValue] = useState(25)
  const [currentFile, setCurrentFile] = useState(selectedFile)
  const [chunkTimes, setChunkTimes] = useState([])
   const [firstIndex, setFirstIndex] = useState(clickedIndex)
  const [interval, setinterval] = useState(10)
  const { showToast, renderToasts } = useToast()
  const denoiseTriggered = useRef(false)
  const scrollContainerRef = useRef()
  const stripSvgBottomRef = useRef()
  const currentControlRef = useRef(null)
  currentControlRef.current = currentControl
  const GraphStartTimeRef = useRef(null)
  const [showGrid, setShowGrid] = useState(1)
  const stripSvgRef = useRef()
  const mainSvgRef = useRef()
  const svgRef = useRef()
  let svg = d3.select(svgRef.current)
  const intervalRef = useRef(null)
  intervalRef.current = interval
  const svgLeftRef = useRef(null)
  svgLeftRef.current = svgLeft
  const [h, setH] = useState(1600)
  const ecgColors = ['green', 'black']
  const mmmvArr = [2.5, 5, 10, 15]
  const mmsArr = [15, 20, 25, 35]
  const heightOfRow = 129
  const sample_rate = 250
  const MAIN_GRAPH_DURATION = 10 // Show 10 seconds in main graph
  const STRIP_HEIGHT = 650
  const MAIN_HEIGHT = 350
  const ChangeAmplitude = () => ShowHideDropDown(false, false, false, false, false, false)
  const ChangeSpeed = () => ShowHideDropDown(false, false, false, false, false, false)

  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef();
  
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

  function ChangeColor() {
    ShowHideDropDown(false, false, false, false, false, false)
  }
  function EcgGraphClick() {
    changeCurrentControl(CurrentTool.Pointer)
  }
  function changeCurrentControl(newValue) {
    setcurrentControl(newValue)
  }

  const formatSelectedFile = (filePath) => {
    if (!filePath) return ''
    const parts = filePath.split('/')
    const blockNumber = parts[parts.length - 2]
    const fileName = parts[parts.length - 1]
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '')
    const dateTimeMatch = nameWithoutExt.match(/^(\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2})/)
    const dateTime = dateTimeMatch ? dateTimeMatch[1] : nameWithoutExt
    return `${dateTime} (${blockNumber})`
  }
  
  function EcgInvert() {
    if (invertGraphs === 0) {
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

  const getRealIndex = (path) => {
    if (!path) return -1
    return EcgList.findIndex((item) => item === path)
  }

  const extractBlockNumber = (path) => {
    const parts = path.split('/')
    if (parts.length >= 5) {
      const blockNumber = parts[parts.length - 2]
      return !isNaN(blockNumber) ? parseInt(blockNumber) : null
    }
    return null
  }

  const fetchEcgFileData = async (index, patientId) => {
    const response = await getECGFile({ index, patientId, physicianId })
    if (!response.data) throw new Error(`No data in response for index ${index}`)
    const fileContent = await fetchS3File(response.data.url)
    const ecgValues = fileContent.data
    if (!ecgValues) throw new Error(`Failed to fetch ECG values for index ${index}`)
    return ecgValues
  }

  const setMainDimensions = async () => {
    let containerElement;
    if (isFullPage) {
        containerElement = containerRef.current;
    } else {
        containerElement = containerRef.current || document.querySelector('.custom-modal-width .modal-body');
    }
    const containerWidth = containerElement?.clientWidth || window.innerWidth;
    const containerHeight = containerElement?.clientHeight || window.innerHeight;
    
    let w = globalW;
    if (containerWidth) {
        // Reduce padding for fullscreen, keep minimal for normal mode
        const padding = isFullPage ? 20 : 40;
        w = containerWidth - padding; 
        setglobalW(w);
    }
    
    setContainerDimensions({ 
        width: containerWidth, 
        height: containerHeight 
    });
    
    const returnObj = { w: w, mmsValue: mmsValue };
    return returnObj;
  };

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

  const fetchNewStrip = (direction) => {
    const currentIndex = cacheKeysList.findIndex((key) => key === currentFile)
    let newIndex = currentIndex

    if (direction === 'next' && currentIndex < cacheKeysList.length - 1) {
      newIndex = currentIndex + 1
    } else if (direction === 'prev' && currentIndex > 0) {
      newIndex = currentIndex - 1
    } else {
      return
    }

    if (newIndex !== -1) {
      const newFileName = cacheKeysList[newIndex]
      const selectedStripData = entireEcgData[newIndex]
      const denoiseEnabledData = finalData[newIndex]
      let processedData = []
      if (!denoiseEnabled) {
        processedData = String(selectedStripData)
          .split(/[\s,]+/)
          .filter((val) => val.trim() !== '')
          .map(Number)
      } else {
        try {
          const parsedDataObject = JSON.parse(
            String(denoiseEnabledData)
              .replace(/NaN|Infinity|-Infinity/g, 'null')
              .trim(),
          )
          processedData = parsedDataObject.denoised_signal?.map(Number) || []
        } catch (error) {
          console.error('JSON Parsing Error:', error)
          processedData = []
        }
      }
      setCurrentFile(newFileName)
      setData(processedData)
      setScrollPosition(0)
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollLeft = 0
      }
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
        const parsedDataArray = finalData.map((item) => {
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
    return combinedProcessedArray
  }

  const fetchS3File = async (signedUrl) => {
    try {
      const response = await axios.get(signedUrl, { responseType: 'text' })
      return response
    } catch (error) {
      console.error('Error fetching S3 file:', error)
      throw error
    }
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
        setData(cachedValues)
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
      setFinalData(finalData)
      setUpdatedIndex(index)
      setIsLoading(false)
    } catch (error) {
      console.error('Error fetching ECG values:', error)
    }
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
        setDenoiseEnabled((prev) => {
          const newValue = !prev
          localStorage.setItem('denoiseEnabled', newValue)
          return newValue
        })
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

  const updateDenoised = async () => {
    try {
      setEcgStripUpdate(true)
      await handleDenoised()
    } catch (error) {
      console.log('error', error)
    }
  }
  
  const renderStripGraph = () => {
    if (!data || !sampleRate || data.length === 0 || !stripSvgRef.current) return;
    const svg = d3.select(stripSvgRef.current);
    svg.selectAll('*').remove();
    
    const totalDuration = data.length / sampleRate;
    const maxStartTime = Math.max(0, totalDuration - MAIN_GRAPH_DURATION);
    const startTime = scrollPosition * maxStartTime;
    const startIndex = Math.floor(startTime * sampleRate);
    const endIndex = Math.min(startIndex + MAIN_GRAPH_DURATION * sampleRate, data.length);
    const visibleData = data.slice(startIndex, endIndex);
    const pixelsPerSecond = mmsValue * 9; 
    
    let svgWidth, height;
    
    if (isFullPage && containerDimensions.width > 0) {
        // Use almost full width for fullscreen, minimal padding
        svgWidth = containerDimensions.width - 20;
        height = containerDimensions.height - 200;
    } else {
        // For normal mode, still try to use available width
        const minWidth = MAIN_GRAPH_DURATION * pixelsPerSecond;
        svgWidth = containerDimensions.width > 0 ? 
                   Math.max(containerDimensions.width - 40, minWidth) : 
                   minWidth;
        height = STRIP_HEIGHT;
    }
    
    // Reduce margins for more graph space
    const margin = { top: 5, right: 10, bottom: 20, left: 10 };

    const xScale = d3
        .scaleLinear()
        .domain([0, visibleData.length / sampleRate])
        .range([margin.left, svgWidth - margin.right]);

    let localYRange = 30000 / mmvValue;
    const yScale = d3
        .scaleLinear()
        .domain([-localYRange, localYRange])
        .nice()
        .range([height - margin.bottom, margin.top]);

    if (showGrid == 1) {
        svg
            .append('pattern')
            .attr('id', 'mainGrid-pattern')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 50)
            .attr('height', 40)
            .append('image')
            .attr('xlink:href', '/images/Grid3.png')
            .attr('width', 50)
            .attr('height', 50)
            .attr('rx', 25)
            .attr('ry', 25);
            
        svg
            .append('rect')
            .attr('fill', 'url(#mainGrid-pattern)')
            .attr('x', 0)
            .attr('y', 0)
            .attr('width', svgWidth)
            .attr('height', height);
    }

    const lineGenerator = d3
        .line()
        .x((d, i) => xScale(i / sampleRate))
        .y((d) => yScale(invertGraphs ? -d : d))
        .curve(d3.curveLinear);

    svg
        .append('path')
        .datum(visibleData)
        .attr('fill', 'none')
        .attr('stroke', getEcgColor)
        .attr('stroke-width', 2)
        .attr('d', lineGenerator);

    svg.attr('width', svgWidth).attr('height', height);
};

// Fix 3: Update renderMainGraph for full width
const renderMainGraph = () => {
    if (!data || !sampleRate || data.length === 0 || !stripSvgBottomRef.current) return;
    const svg = d3.select(stripSvgBottomRef.current);
    svg.selectAll('*').remove();
    
    const totalDuration = 60;
    let svgWidth;
    
    if (isFullPage && containerDimensions.width > 0) {
        // Use almost full width for fullscreen
        svgWidth = containerDimensions.width - 20;
    } else {
        // For normal mode, use available width or fallback
        svgWidth = containerDimensions.width > 0 ? 
                   containerDimensions.width - 40 : 
                   MAIN_GRAPH_DURATION * mmsValue * 9;
    }
    
    const height = 60;
    const margin = { top: 5, right: 10, bottom: 20, left: 10 };

    const xScale = d3
        .scaleLinear()
        .domain([0, totalDuration])
        .range([margin.left, svgWidth - margin.right]);

    const yScale = d3
        .scaleLinear()
        .domain(d3.extent(data))
        .nice()
        .range([height - margin.bottom, margin.top]);

    svg.append('rect').attr('fill', '#fff').attr('width', 10).attr('height', height);

    const lineGenerator = d3
        .line()
        .x((d, i) => xScale(i / sampleRate))
        .y((d) => yScale((invertGraphs ? -d : d) * 0.6))
        .curve(d3.curveLinear);

    svg
        .append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', getEcgColor)
        .attr('stroke-width', 0.5)
        .attr('d', lineGenerator);

    const maxStartTime = Math.max(0, totalDuration - MAIN_GRAPH_DURATION);
    let startTime = scrollPosition * maxStartTime;
    const endTime = Math.min(startTime + MAIN_GRAPH_DURATION, totalDuration);
    const indicatorStart = xScale(startTime);
    const indicatorEnd = xScale(endTime);
    
    const viewport = svg
        .append('rect')
        .attr('x', indicatorStart)
        .attr('y', 0)
        .attr('width', indicatorEnd - indicatorStart)
        .attr('height', height)
        .attr('fill', 'rgba(112, 107, 107, 0.6)')
        .attr('stroke', '#444')
        .attr('cursor', 'grab')
        .call(
            d3
                .drag()
                .on('start', function () {
                    d3.select(this).attr('cursor', 'grabbing');
                })
                .on('drag', function (event) {
                    const dx = event.dx * 0.6;
                    const newStartX = parseFloat(d3.select(this).attr('x')) + dx;
                    const boundedStartX = Math.max(
                        margin.left,
                        Math.min(newStartX, svgWidth - (indicatorEnd - indicatorStart)),
                    );

                    const newStartTime = xScale.invert(boundedStartX);
                    const newScrollPosition = newStartTime / maxStartTime;

                    if (newScrollPosition >= 0 && newScrollPosition <= 1) {
                        setScrollPosition(newScrollPosition);
                    }
                    d3.select(this).attr('x', boundedStartX);
                    if (scrollContainerRef.current) {
                        const container = scrollContainerRef.current;
                        const viewportX = boundedStartX;
                        const viewportWidth = indicatorEnd - indicatorStart;
                        const scrollMargin = 20;
                        const visibleStart = container.scrollLeft;
                        const visibleEnd = visibleStart + container.clientWidth;
                        if (viewportX + viewportWidth + scrollMargin > visibleEnd) {
                            container.scrollLeft =
                                viewportX + viewportWidth - container.clientWidth + scrollMargin;
                        } else if (viewportX - scrollMargin < visibleStart) {
                            container.scrollLeft = viewportX - scrollMargin;
                        }
                    }
                })
                .on('end', function () {
                    d3.select(this).attr('cursor', 'grab');
                }),
        );

    svg.attr('width', svgWidth).attr('height', height);
};
  const startAutoScroll = () => {
    const container = scrollContainerRef.current
    if (!container) return

    autoScrollIntervalRef.current = setInterval(() => {
      const container = scrollContainerRef.current
      if (!container) return

      const maxScrollLeft = container.scrollWidth - container.clientWidth

      if (container.scrollLeft >= maxScrollLeft) {
        container.scrollLeft = 0
        return
      }

      container.scrollLeft += 0.6
    }, 30)
  }
  const stopAutoScroll = () => {
    if (autoScrollIntervalRef.current) {
      clearInterval(autoScrollIntervalRef.current)
      autoScrollIntervalRef.current = null
    }
  }

  useEffect(() => {
    window.addEventListener('resize', screenResized)
    return () => window.removeEventListener('resize', screenResized)
  }, [])

  useEffect(() => {
    if (selectedStrip) {
      setCurrentFile(selectedFile)
      if (
        Array.isArray(ecgData) &&
        ecgData.length > 0 &&
        JSON.stringify(ecgData) !== JSON.stringify(data)
      ) {
        setData(ecgData)
        setLoading(true)
      }
    }
  }, [ecgData, selectedFile])

  useEffect(() => {
    const processAndSetData = async () => {
      const processedData = await decodeData()
      if (!processedData || processedData.length === 0) return

      setData(processedData)
      setLoading(true)
      const pairValue = processedData.map((y, index) => [index / sample_rate, y])
      const one_sec = mmToPx(mmsValue)
      const localInterval = globalW / one_sec
      setinterval(localInterval)

      const chunkSize = localInterval * sample_rate
      const newChunks = []
      for (let i = 0; i < Math.ceil(pairValue.length / chunkSize); i++) {
        const chunk = pairValue.slice(i * chunkSize, (i + 1) * chunkSize)
        newChunks.push(chunk)
      }

      setChunkValues(newChunks)
      setIndexedDataSet(pairValue)
      setH(newChunks.length * heightOfRow)
    }

    if (isVisible) {
      processAndSetData()
    }
  }, [denoiseEnabled, ecgData, finalData, mmsValue, globalW, sample_rate, isVisible])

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

  useEffect(() => {
    if (!isVisible) {
      stopAutoScroll()
      setScrollPosition(0)
      setLoading(false)
    }
  }, [isVisible])

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!isVisible || !container) return

    const onScroll = () => {
      const scrollLeft = container.scrollLeft
      const maxScrollLeft = container.scrollWidth - container.clientWidth
      const newScrollPosition = maxScrollLeft > 0 ? scrollLeft / maxScrollLeft : 0
      setScrollPosition((prev) =>
        Math.abs(prev - newScrollPosition) > 0.001 ? newScrollPosition : prev,
      )
    }
    container.addEventListener('scroll', onScroll)
    const shouldRender = data && data.length > 0 && sampleRate
    
    if (shouldRender) {
      const renderTimeout = setTimeout(() => {
        try {
          renderMainGraph()
          renderStripGraph()
          if (loading) {
            setLoading(false)
          }
        } catch (error) {
          console.error('Error rendering graphs:', error)
          setLoading(false)
        }
      }, 10)
      return () => {
        container.removeEventListener('scroll', onScroll)
        clearTimeout(renderTimeout)
      }
    }
    return () => {
      container.removeEventListener('scroll', onScroll)
    }
  }, [data,isVisible,sampleRate,invertGraphs,scrollPosition,showGrid,getEcgColor,mmvValue,mmsValue,loading,finalData])

  useEffect(() => {
    if (isVisible && data && data.length > 0 && sampleRate) {
      const forceRenderTimeout = setTimeout(() => {
        renderMainGraph()
        renderStripGraph()
      }, 50)
      return () => clearTimeout(forceRenderTimeout)
    }
  }, [isVisible, data, sampleRate])

  useEffect(() => {
    if (isFullPage) {
        document.body.style.overflow = 'hidden';
        // Multiple triggers to ensure proper sizing
        const triggerResize = async () => {
            await setMainDimensions();
            // Trigger graph re-render after dimensions are set
            setTimeout(() => {
                renderStripGraph();
                renderMainGraph();
            }, 50);
        };
        
        // Immediate trigger
        triggerResize();
        
        // Delayed trigger to handle any animation/layout delays
        setTimeout(triggerResize, 200);
        
    } else {
        document.body.style.overflow = 'unset';
        setTimeout(async () => {
            await setMainDimensions();
            setTimeout(() => {
                renderStripGraph();
                renderMainGraph();
            }, 50);
        }, 100);
    }
    
    return () => {
        document.body.style.overflow = 'unset';
    };
}, [isFullPage]);

useEffect(() => {
    if (containerDimensions.width > 0) {
        renderStripGraph();
        renderMainGraph();
    }
}, [containerDimensions]);

  if (!isVisible) return null
  
  return (
    <CModal
      visible={isVisible}
      onClose={onClose}
      size={isFullPage ? 'fullscreen' : 'xl'}
      alignment="center"
      className={`custom-modal-width ${isFullPage ? 'full-page-modal' : ''}`}
    >
      <div className="ecgstrip--right__top">  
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
            </div>
          </div>
          <div className="ecg--right__top__controls__right">
            <div className="controls--pt2">
              <Tooltip className="new-tooltip" id="autoscroll-tooltip" />
              <a
                data-tooltip-id="autoscroll-tooltip"
                data-tooltip-content={isAutoScrolling ? 'Stop Autoscroll' : 'Start Autoscroll'}
                data-tooltip-place="bottom"
                onClick={() => {
                  if (!isAutoScrolling) {
                    startAutoScroll()
                  } else {
                    stopAutoScroll()
                  }
                  setIsAutoScrolling(!isAutoScrolling)
                }}
              >
                {isAutoScrolling ? (
                  <BiPause size={24} color="#0970E8" />
                ) : (
                  <BiPlay size={24} color="#99C5F1" />
                )}
              </a>
              <button className="icon-btn" onClick={() => updateDenoised()} disabled={isLoading}>
                <Activity size={24} color={denoiseEnabled ? '#0970E8' : '#99C5F1'} />
              </button>
              <button className="icon-btn" onClick={() => setIsFullPage(!isFullPage)}>
                <Fullscreen size={24} color={isFullPage ? '#0970E8' : '#99C5F1'} />
              </button>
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
                  onClick={() => ShowHideDropDown(!DropDown.MV, false, false, false, false, false)}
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
                  onClick={() => ShowHideDropDown(false, !DropDown.MS, false, false, false, false)}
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
                  <FaCaretDown />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CModalBody 
        ref={containerRef}
        style={{ 
            padding: '0', 
            display: 'flex', 
            flexDirection: 'column',
            height: isFullPage ? '100vh' : 'auto',
            overflow: 'hidden'
        }}
    >
        <div style={{ 
            padding: isFullPage ? '5px' : '10px', 
            backgroundColor: 'white',
            flex: isFullPage ? '1' : 'none',
            display: 'flex',
            flexDirection: 'column'
        }}>
          <div className="ecgstrip-clinic-details no-background ">
            <div className="cl-left mt-2">
              <div className="info-detail"></div>
              <div className="info-detail"></div>
              <CModalTitle style={{ fontWeight: 600 }}>
                <span
                  style={{
                    color: '#3399FF',
                    fontWeight: '500',
                    fontSize: '1rem',
                    marginLeft: '4px',
                  }}
                >
                  {formatSelectedFile(currentFile)}
                </span>
              </CModalTitle>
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
          <div />
          <div className="container-xl" style={{ 
            flex: isFullPage ? '1' : 'none',
            // padding: isFullPage ? '0' : 'inherit' 
        }}>
                <div className="row justify-content-center" style={{ 
                height: '100%',
                // margin: isFullPage ? '0' : 'inherit' 
            }}>
                    <div className="rounded-3 p-0 ml-auto overflow-hidden" 
                         style={{ 
                             height: isFullPage ? 'calc(100% - 10px)' : 'auto',
                             display: 'flex',
                             alignItems: 'center',
                             justifyContent: 'center',
                             width: '100%'
                         }}>
                        <svg ref={stripSvgRef} className="w-100" style={{ maxHeight: '100%' }}></svg>
                    </div>
                </div>
            </div>
            
            <div className="bg-white rounded pb-2">
                <div className="d-flex align-items-center justify-content-between">
                    <div
                        className="flex-grow-1"
                        ref={scrollContainerRef}
                        style={{
                            height: '60px',
                            overflowX: 'auto',
                            overflowY: 'hidden',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <div style={{ width: 'max-content' }}>
                            <svg ref={stripSvgBottomRef} style={{ display: 'block' }} />
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            type="button"
                            className="btn btn-primary text-white btn-md ms-4"
                            onClick={() => fetchNewStrip('prev')}
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary text-white btn-md"
                            onClick={() => fetchNewStrip('next')}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </CModalBody>
    </CModal>
  )
}

export default EcgStripModal
