import React, { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import './EcgGraph.css'
import { useLocation } from 'react-router-dom'
import { FaCaretDown } from 'react-icons/fa'
import { Tooltip } from 'react-tooltip'
import NotificationCriteria from '../../../components/models/NotificationCriteria'
import { postMDN } from '../../../service/technician'
const MdNotification = React.lazy(() => import('../../../components/models/MdNotification'))
function EcgGraph() {
  const [IndexedDataSet, setIndexedDataSet] = useState([])
  const [chunkValues, setChunkValues] = useState([])
  const [globalW, setglobalW] = useState(window.innerWidth)
  const [h, setH] = useState(1600)
  const [interval, setinterval] = useState(10)
  const intervalRef = useRef(null)
  intervalRef.current = interval
  const [getEcgColor, setEcgColor] = useState('green')
  const [showGrid, setShowGrid] = useState(1)
  const [mmsValue, setmmsValue] = useState(15)
  const [mmvValue, setmmvValue] = useState(10)
  const [SelectedmmsValue, setSelectedmmsValue] = useState('15mm/s')
  const [SelectedmmvValue, setmmvSelectedmmvValue] = useState('10mm/mV')
  const mmmvArr = [10, 15, 20]
  const mmsArr = [15, 20, 25, 35, 50]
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
  const [annotationOpen, setAnnotationOpen] = useState(false)
  const [clickRectStart, setclickRectStart] = useState(-1)
  const [clickPointerStart, setclickPointerStart] = useState(-1)
  const [BeatDiv, setBeatDiv] = useState(false)
  const [selectedMeasurementIndex, setSelectedMeasurementIndex] = useState(-1)
  const [selectedAnnotationIndex, setSelectedAnnotationIndex] = useState(-1)
  const [LineCount, setLineCount] = useState(6)
  const [intervalSplitView, setintervalSplitView] = useState(10)
  const [invertGraph, setInvertGraph] = useState(0)
  const [GraphStartTime, setGraphStartTime] = useState(0)
  const [ecgArr, setEcgArr] = useState()
  const [mdnEcgValues, setMdnEcgValues] = useState([])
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
  let annotationDragStarted = false
  let dragStarted = false
  let evtDragStarted = false
  let evtDragMode = ''
  let dragStartX = 0
  let dragStartY = 0

  let rythmStarted = false
  let rythmStartX = 0
  let rythmStartY = 0
  let rythmEndX = 0
  let rythmEndY = 0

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

  const [svgLeft, setsvgLeft] = useState(0)
  const svgLeftRef = useRef(null)
  svgLeftRef.current = svgLeft

  const [svgTop, setsvgTop] = useState(0)
  const svgTopRef = useRef(null)
  svgTopRef.current = svgTop

  const [dimensionsDone, setdimensionsDone] = useState(false)
  const dimensionsDoneRef = useRef(null)
  dimensionsDoneRef.current = dimensionsDone

  const handleModalClose = () => {
    if(showRhythmPopup===true){
      console.log(showRhythmPopup)
      setShowRhythmPopup(false)
    }
  }

  const [svgScrollTop, setsvgScrollTop] = useState(0)
  const svgScrollTopRef = useRef(null)
  svgScrollTopRef.current = svgScrollTop

  const location = useLocation()
  const globalWRef = useRef(null)
  globalWRef.current = globalW
  const heightOfRow = 129
  const sample_rate = 250
  const { ecgValues, patientData } = location.state || {}
  const mmToPx = (mm, dpi = 96) => mm * (dpi / 25.4)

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

  const setMainDimensions = () => {
    const BottomDivWidth =
      document.getElementById('MainSVGContainer')?.clientWidth || window.innerWidth
    let w = globalW
    if (BottomDivWidth) {
      w = BottomDivWidth
      setglobalW(w)
    }

    let boundingRect = document.getElementById('mainSVG')?.getBoundingClientRect()
    setsvgLeft(boundingRect?.left)
    setsvgTop(boundingRect?.top)

    let localInterval = getAndUpdateInterval(w, BottomDiv.ECGSplitView, mmsValue)
    var returnObj = { w: w, localInterval: localInterval }
    setdimensionsDone(true)
    return returnObj
  }

  const decodeData = () => {
    const processedArray = ecgValues
      .split(/[\s,]+/)
      .filter((val) => val.trim() !== '')
      .map(Number)
    setEcgArr(processedArray)
    console.log('processed arr', processedArray)
    const pairValue = processedArray.map((y, index) => [index / sample_rate, y])

    // Initial rendering: Divide data into 6 chunks
    const one_sec = mmToPx(mmsValue)
    const localinterval = globalW / one_sec
    console.log('localinterval', localinterval, 'mmsValue', mmsValue)
    setinterval(localinterval)
    // Chunk size based on interval (speed)
    const chunkSize = localinterval * sample_rate
    console.log(chunkSize, 'chunk size')
    const newChunks = []
    for (let i = 0; i < Math.ceil(pairValue.length / chunkSize); i++) {
      const chunk = pairValue.slice(i * chunkSize, (i + 1) * chunkSize)
      newChunks.push(chunk)
    }
    console.log(newChunks)
    setChunkValues(newChunks)
    setIndexedDataSet(pairValue)
    setH(newChunks.length * heightOfRow) // Adjust SVG height dynamically
  }

  // mdn selection

  function resetVariables() {
    setSelectedMeasurementIndex(-1);
    setSelectedAnnotationIndex(-1);
    clearTempStuff();
  }

  function clearTempStuff() {
    setclickRectStart(-1)
    d3.selectAll('.clickRect').remove()
    setclickPointerStart(-1)
    d3.selectAll(".clickPointerRect").remove();
    d3.selectAll('.rythmMarkers').remove()
    d3.selectAll('.annotationTools').remove()
    d3.selectAll('.annoationLabels').remove()
    d3.selectAll(".savedCalipers").remove();
    d3.selectAll(".rythmSelection").remove();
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
    // TagTool: 4,
    invertTool: 4,
    // AnnotationTool: 5,
    gridTool: 5,
    SplitBox: 6,
  }

  const handleAnnotationOpen = (action = false) => {
    if (action === true) {
      setAnnotationOpen(action)
    } else {
      setAnnotationOpen(false)
    }
  }

  function mouseDownOnRhythmStrip(x, y) {
    setSelectedAnnotationIndex(-1)
    resetVariables();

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

    // if (!episodeStarted.current) {
    // Start a new record
    episodeStarted.current = true
    let lx = x - 3 * (globalW / intervalRef.current)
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
    console.log(GraphStartTimeRef.current, x, y, 'GraphStartTimeRef.current,x,y')
    let rx = x + 3 * (globalW / intervalRef.current)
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
    console.log('rthmx rthmy', rythmEndX, rythmEndY)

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

    if(episodeEndTime.current<(GraphStartTimeRef.current+(interval*LineCountRef.current))){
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
    // Open the popup to get the rest of the input
    // setShowRhythmPopup(true);

    // Highlight the selection
    for (let li = 0; li < LineCountRef.current; li++) {
      let rx = rythmStartX
      let ry = li * heightOfRow
      let x = GraphStartTimeRef.current + li * interval
      let y = GraphStartTimeRef.current + (li + 1) * interval
      console.log('Initial rythmStartX:', rythmStartX, 'Calculated rx:', rx)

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
      // console.log(
      //   episodeStartTime.current,
      //   episodeEndTime.current,
      //   'episodeStartTime.current,episodeEndTime.current',
      // )

      const startindexvalue = Math.ceil(episodeStartTime.current * sample_rate)
      const endindexvalue = Math.ceil(episodeEndTime.current * sample_rate)
      const selectedEcgValues = ecgArr?.slice(startindexvalue, endindexvalue)
      if(selectedEcgValues.length>0){
        setMdnEcgValues(selectedEcgValues)
      }
      console.log('selectedecgvalues', selectedEcgValues)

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
          .attr('style', 'cursor:move')
          .attr('fill', 'rgba(250, 160, 160,0.4)')
      }
    }
    // }
  }
  function mouseDownOnEvent(x, y, mode) {
    setSelectedAnnotationIndex(-1)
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
        toast.error('Invalid selection. Start time should be lesser than End time.')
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
        toast.error('Invalid selection. End time should be greater than Start time.')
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
      handlePointClick(timeInSeconds)
      setclickPointerStart(timeInSeconds)
      setlastClick(AppArea.MainGraph)
      let convertedTime = Utility.ConvertSecondsIntoTimeFormat(timeInSeconds)
      if (pickStartTimeRef.current) {
        setEvtStartTime(convertedTime)
        evtDragMode = 'start'
        evtDragStarted = true
        mouseDownOnEvent(getSVGx(e.pageX), getSVGy(e.pageY), 'start')
      } else if (pickEndTimeRef.current) {
        setEvtEndTime(convertedTime)
        evtDragMode = 'end'
        evtDragStarted = true
        mouseDownOnEvent(getSVGx(e.pageX), getSVGy(e.pageY), 'end')
      }
      // END TEST
    } else if (currentControlRef.current === CurrentTool.Caliper) {
      //     console.log('start drag - horizontal cliper');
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
          GraphStartTimeRef.current;
          if (
            timeInSeconds >= episodeStartTime.current &&
            timeInSeconds <= episodeEndTime.current
          ) {
            // console.log("checking time",timeInSeconds, episodeStartTime.current, episodeEndTime.current)
            // handleModalClose()
            setTimeout(()=>{
              setShowRhythmPopup(true)
            },300);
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
        handleHorizontalCaliper(false, getSVGx(e.pageX), getSVGy(e.pageY), false)
      } else if (currentControlRef.current === CurrentTool.StripTool) {
        if (stripSelection) {
          mouseDownOnRhythmStrip(getSVGx(e.pageX), getSVGy(e.pageY))
        }
      }
    }
    if(currentControlRef.current === CurrentTool.Pointer && evtDragStarted){
      let timeInSeconds = findTimeForMainMouseCoordinates(e.pageX, e.pageY);
      let convertedTime = Utility.ConvertSecondsIntoTimeFormat(timeInSeconds);
      if(evtDragMode==='start'){
        setEvtStartTime(convertedTime);
      }else{
        setEvtEndTime(convertedTime);
      }
      mouseDownOnEvent(getSVGx(e.pageX), getSVGy(e.pageY), evtDragMode);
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
    //  console.log('startx : ' + startX + ', startY : ' + startY + ', endX : ' + endX + ', endY: ' + endY);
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
    changeCurrentControl(CurrentTool.Pointer);
    handleAnnotationOpen(false)
  }

  function TagTool() {
    resetVariables()
    handleAnnotationOpen(false)
    if (currentControl !== CurrentTool.TagTool) {
      changeCurrentControl(CurrentTool.TagTool)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
    ShowHideBottomDiv(false, false, false)
    setBeatDiv(false)
  }

  function HorizontalCaliperTool() {
    handleAnnotationOpen(false)
    if (currentControl !== CurrentTool.Caliper) {
      changeCurrentControl(CurrentTool.Caliper)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
  }

  function StripTool() {
    resetVariables()
    handleAnnotationOpen(false)
    if (currentControl !== CurrentTool.StripTool) {
      changeCurrentControl(CurrentTool.StripTool)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
    ShowHideBottomDiv(false, false, false)
    setBeatDiv(false)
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

  function EcgInvert() {
    if (invertGraph === 0) {
      setInvertGraph(1);
    } else {
      setInvertGraph(0);
    }
    if (currentControl !== CurrentTool.invertTool) {
      changeCurrentControl(CurrentTool.invertTool)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
  }
  function ShowHideGrid() {
    if (showGrid === 1) {
      setShowGrid(0);
    } else {
      setShowGrid(1);
    }
    if (currentControl !== CurrentTool.gridTool) {
      changeCurrentControl(CurrentTool.gridTool)
    } else {
      changeCurrentControl(CurrentTool.Pointer)
    }
  }

  useEffect(() => {
    setMainDimensions()
    if (ecgValues) {
      decodeData()
    }
    const handleResize = () => {
      setMainDimensions()
    }
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [mmsValue, interval, ecgValues])

  useEffect(() => {
    const svg = d3
      .select(svgRef.current)
      .attr('width', globalW)
      .attr('height', h)
      .attr('clip-path', 'url(#clip)') // Add clipping path
      .on('mousedown', MouseDown)
      .on('mouseup', MouseUp)
      .on('mousemove', MouseMove)
    // .on('mouseout', MouseOut)
    svg.selectAll('*').remove()
    // Define yScale
    const yScale = d3
      .scaleLinear()
      .domain([-30000 / mmvValue, 30000 / mmvValue])
      .range([heightOfRow, 0])
    chunkValues.forEach((chunk, i) => {
      if (chunk && chunk.length > 0) {
        // Local xScale for the current chunk
        const chunkStartTime = chunk[0][0]
        const chunkEndTime = chunk[chunk.length - 1][0]
        const localXScale = d3
          .scaleLinear()
          .domain([chunkStartTime, chunkStartTime + interval]) // Scale to the chunk's time range
          .range([0, globalW]) // Map to the full width of the graph
        const lineGenerator = d3
          .line()
          .x((d) => localXScale(d[0]))
          .y((d) => yScale(invertGraph === 0 ? d[1] : -d[1]))
          .curve(d3.curveLinear)
        svg
          .append('path')
          .data([chunk])
          .join('path')
          .attr('class', `mainViewLine line-${i}`)
          .attr('d', lineGenerator)
          .attr('transform', `translate(0, ${heightOfRow * i})`)
          .attr('fill', 'none')
          .attr('stroke', getEcgColor)
      }
    })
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
  }, [chunkValues, globalW, mmvValue, mmsValue, interval,invertGraph,showGrid])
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
  const [rhythmAnnotationData, setRhythmAnnotationData] = useState({});
  const handleRhythmSubmit = (data) => {
    console.log('Rhythm Annotation Data:', data);
    // setRhythmAnnotationData(data);
    const findings = [];
    if (data.selectedCheckbox) findings.push(data.selectedCheckbox);
    if (data.selectedReportOption) findings.push(data.selectedReportOption);

    setRhythmAnnotationData({ 
      ...data, 
      findings, // Add findings array to the rhythm annotation data
    });
  };
  const saveMDN = async () => {
    const mdnDatas = {
      patientId: patientData.patientId,
      data: {
        ecg: mdnEcgValues.join(' ') 
      },
      preliminaryFindings: rhythmAnnotationData.otherText, 
      // reportType: patientData.reportType, 
      reportType: 'Onset', 
      startDate: patientData.selectedDate,
      endDate: patientData.selectedDate,
      findings: rhythmAnnotationData.findings, // Use findings array
    };
    console.log('hai mdn',mdnDatas)
    try {
      const response = await postMDN({ mdnData: mdnDatas });
      clearTempStuff()
      console.log("response", response);
    } catch (error) {
      console.error("Error while saving MDN:", error.response?.data || error.message);
    }
  }
  useEffect(() => {
    saveMDN()
  }, [rhythmAnnotationData])

  const viewNotificationCriteria = () => {
    setNotificationCriteriaVisible(true)
  }

 
  return (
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
                  className={`${
                    currentControl === 1 ? "active_tool control--open1" : ""
                  }`}
                >
                  <Tooltip className="new-tooltip" id="caliper-tooltip" />
                  <img src="/images/Vector.svg" alt="cross" className="e-norm" />
                </a>
                <a
                  data-tooltip-id="caliper-tooltip"
                  data-tooltip-content="Horizontal Caliper Tool"
                  data-tooltip-place="bottom"
                  onClick={() => HorizontalCaliperTool()}
                  className={`${
                    currentControl === 2 ? "active_tool control--open1" : ""
                  }`}
                >
                  <Tooltip className="new-tooltip" id="caliper-tooltip" />
                  <img src="/images/e2.svg" alt="cross" className="e-norm" />
                </a>
                <a
                  data-tooltip-id="caliper-tooltip"
                  data-tooltip-content="MD-Notification"
                  data-tooltip-place="bottom"
                  onClick={() => StripTool()}
                  className={`${
                    currentControl === 3 ? "active_tool control--open1" : ""
                  }`}
                >
                  <Tooltip className="new-tooltip" id="caliper-tooltip" />
                  <img src="/images/md.svg" alt="cross" className="e-norm" />
                </a>
                <a
                  data-tooltip-id="caliper-tooltip"
                  data-tooltip-content="Invert graph"
                  data-tooltip-place="bottom"
                  onClick={() => EcgInvert()}
                  className={`${
                    currentControl === 4 ? "active_tool control--open1" : ""
                  }`}
                >
                  <Tooltip className="new-tooltip" id="caliper-tooltip" />
                  <img src="/images/e5.svg" alt="cross" className="e-norm" />
                </a>
                <a
                  data-tooltip-id="caliper-tooltip"
                  data-tooltip-content="Show/Hide Grid"
                  data-tooltip-place="bottom"
                  onClick={() => ShowHideGrid()}
                  className={`${
                    currentControl === 5 ? "active_tool control--open1" : ""
                  }`}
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
              </div>
            </div>
            <div className="ecg--right__top__controls__right">
              <div className="controls--pt2">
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
                <div className="controls--pt2__ddl">
                  <a>
                    <span>Channel</span>
                    <FaCaretDown />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="clinic-details">
          <div className="cl-left"></div>

          <div className="cl-right">
            <div className="info-detail">
              <span className="c-name">Clinic Name :</span>
              <span className="c-text pntxt">Trinity Health</span>
            </div>
            <div className="info-detail">
              <span className="c-name">Physician Name :</span>
              <span className="c-text">Dr.Cooper</span>
            </div>
          </div>
        </div>
        <div
          className="MainSVGContainer"
          id="MainSVGContainer"
          style={{
            height: '700px',
            position: 'relative',
            overflowY: 'auto',
            overflowX: 'hidden',
            // paddingLeft: '20px'
          }}
        >
          <svg id="mainSVG" ref={svgRef} style={{ width: '100%' }} />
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
        
      />
    </div>
  )
}
export default EcgGraph
