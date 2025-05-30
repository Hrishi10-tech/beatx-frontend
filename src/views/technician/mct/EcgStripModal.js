import { CModal, CModalBody, CModalHeader, CModalTitle } from '@coreui/react-pro'
import React, { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'

function EcgStripModal({
  isVisible,
  onClose,
  selectedStrip,
  cacheKeysList,
  entireEcgData,
  denoiseEnabled,
}) {
  const svgRef = useRef()
  const yAxisRef = useRef()
  const containerRef = useRef()
  const scrollIntervalRef = useRef(null)
  const [isAutoScrolling, setIsAutoScrolling] = useState(false)
  const [graphRendered, setGraphRendered] = useState(true)
  const { ecgData, sampleRate, invertGraph, mmvValue, mmsValue, selectedFile } = selectedStrip
  const [data, setData] = useState([])
  const [newmmValue, setNewmmValue] = useState(mmvValue)
  const [newmmsValue, setNewmmsValue] = useState(mmsValue)
  const [currentFile, setCurrentFile] = useState(selectedFile)
  const gainValues = [5, 10, 15, 20]
  const speedValues = [15, 20, 25, 30, 35]

  useEffect(() => {
    if (selectedStrip) {
      setNewmmValue(mmvValue)
      setNewmmsValue(mmsValue)
      setCurrentFile(selectedFile)
      if (Array.isArray(ecgData) && ecgData.length > 0) {
        setData(ecgData)
      }
    }
  }, [selectedStrip, ecgData, mmvValue, mmsValue, selectedFile])

  useEffect(() => {
    if (!isVisible) {
      setGraphRendered(false)
    }
  }, [isVisible])

  const decreaseGain = () => {
    const currentIndex = gainValues.indexOf(newmmValue)
    if (currentIndex > 0) {
      setNewmmValue(gainValues[currentIndex - 1])
    }
  }
  const increaseGain = () => {
    const currentIndex = gainValues.indexOf(newmmValue)
    if (currentIndex < gainValues.length - 1) {
      setNewmmValue(gainValues[currentIndex + 1])
    }
  }
  const decreaseSpeed = () => {
    const currentIndex = speedValues.indexOf(newmmsValue)
    if (currentIndex > 0) {
      setNewmmsValue(speedValues[currentIndex - 1])
    }
  }
  const increaseSpeed = () => {
    const currentIndex = speedValues.indexOf(newmmsValue)
    if (currentIndex < speedValues.length - 1) {
      setNewmmsValue(speedValues[currentIndex + 1])
    }
  }

  const startAutoScroll = () => {
    if (!containerRef.current) return
    const container = containerRef.current

    setIsAutoScrolling(true)

    scrollIntervalRef.current = setInterval(() => {
      container.scrollLeft += 3 // Adjust speed as needed

      if (container.scrollLeft + container.clientWidth >= container.scrollWidth) {
        clearInterval(scrollIntervalRef.current)
        setIsAutoScrolling(false)
        setTimeout(() => {
          container.scrollLeft = 0
        }, 500) // wait 0.5 seconds before jumping back to start
      }
    }, 20) // Adjust interval for smoother or faster scrolling
  }

  const stopAutoScroll = () => {
    clearInterval(scrollIntervalRef.current)
    setIsAutoScrolling(false)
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
      let processedData = []
      if (!denoiseEnabled) {
        processedData = String(selectedStripData)
          .split(/[\s,]+/)
          .filter((val) => val.trim() !== '')
          .map(Number)
      } else {
        try {
          const parsedData = selectedStripData
            .toString()
            .replace(/NaN|Infinity|-Infinity/g, 'null')
            .trim()
          const parsedJson = JSON.parse(parsedData)
          processedData = parsedJson.denoised_signal?.map(Number) || []
        } catch (error) {
          console.error('JSON Parsing Error:', error)
          processedData = []
        }
      }
      setCurrentFile(newFileName)
      setData(processedData)
    }
  }

  useEffect(() => {
    if (!isVisible || !Array.isArray(data) || data.length === 0) return
    const svg = d3.select(svgRef.current)
    const yAxisSvg = d3.select(yAxisRef.current)
    svg.selectAll('*').remove()
    yAxisSvg.selectAll('*').remove()

    if (!Array.isArray(data) || data.length === 0) {
      console.error('No data available for rendering')
      return
    }
    // Calculate the total duration of the data in seconds
    const totalDuration = data.length / sampleRate
    // Calculate the width of the SVG based on the mmsValue (speed)
    const mmPerSecond = newmmsValue // mm/s
    const dpi = 96 // Screen DPI
    const mmToPx = (mm) => mm * (dpi / 25.4) // Convert mm to pixels
    const widthPerSecond = mmToPx(mmPerSecond) // Width in pixels per second
    const svgWidth = totalDuration * widthPerSecond // Total width of the SVG

    const height = 250
    const margin = { top: 10, right: 10, bottom: 30, left: 10 } // Increased right margin

    const xScale = d3
      .scaleLinear()
      .domain([0, totalDuration]) // Time in seconds
      .range([margin.left, svgWidth - margin.right]) // Add margin to ensure content doesn't get cut off

    const yScale = d3
      .scaleLinear()
      .domain([-30000 / newmmValue, 30000 / newmmValue]) // Adjust based on newmmValue
      .range([height - margin.bottom, margin.top])

    // Add Y-axis to the static SVG
    const yAxis = d3.axisLeft(yScale)
    yAxisSvg
      .append('g')
      .attr('transform', `translate(${40}, 0)`) // Position y-axis properly
      .call(yAxis)

    // Add background grid lines
    // X-axis grid lines
    const gridLinesX = d3
      .axisBottom(xScale)
      .tickSize(-height + margin.top + margin.bottom)
      .tickFormat('')

    svg
      .append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(gridLinesX)
      .selectAll('line')
      .attr('stroke', '#e0e0e0')
      .attr('stroke-opacity', 0.5)

    // Y-axis grid lines
    const gridLinesY = d3
      .axisLeft(yScale)
      .tickSize(-svgWidth + margin.left + margin.right)
      .tickFormat('')

    svg
      .append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(gridLinesY)
      .selectAll('line')
      .attr('stroke', '#e0e0e0')
      .attr('stroke-opacity', 0.5)

    // Add x-axis
    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(Math.min(totalDuration * 2, 20))
          .tickFormat((d) => `${d}s`),
      )

    // Add ECG line
    const lineGenerator = d3
      .line()
      .x((d, i) => xScale(i / sampleRate))
      .y((d) => yScale(invertGraph ? -d : d))
      .curve(d3.curveLinear)

    svg
      .append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', 'green')
      .attr('stroke-width', 1.5)
      .attr('d', lineGenerator)

    // Set the SVG dimensions
    svg.attr('width', svgWidth).attr('height', height)
    setGraphRendered(true)
    if (containerRef.current) {
      containerRef.current.style.width = `calc(100% - 50px)`
    }
  }, [
    isVisible,
    selectedStrip,
    graphRendered,
    data,
    sampleRate,
    invertGraph,
    newmmValue,
    newmmsValue,
  ])

  if (!isVisible) return null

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

  return (
    <CModal visible={isVisible} onClose={onClose} size="xl" alignment="center">
      <CModalHeader>
        <CModalTitle style={{ fontWeight: 600 }}>
          ECG Strip View –{' '}
          <span
            style={{ color: '#407BFF', fontWeight: '500', fontSize: '1rem', marginLeft: '4px' }}
          >
            {formatSelectedFile(currentFile)}
          </span>
        </CModalTitle>
      </CModalHeader>
      <CModalBody className="stripview-modal-body">
        {/* Tool Box Area */}
        <div className="toolbox-container">
          {/* Left Side - Graph Controls */}
          <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={decreaseGain}
                disabled={gainValues.indexOf(newmmValue) === 0}
                className="btn btn-sm btn-light border rounded-circle px-2 py-1 shadow-sm"
              >
                −
              </button>
              <span className="label-box">Gain({newmmValue} mm/mV)</span>
              <button
                onClick={increaseGain}
                disabled={gainValues.indexOf(newmmValue) === gainValues.length - 1}
                className="btn btn-sm btn-light border rounded-circle px-2 py-1 shadow-sm"
              >
                +
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={decreaseSpeed}
                disabled={speedValues.indexOf(newmmsValue) === 0}
                className="btn btn-sm btn-light border rounded-circle px-2 py-1 shadow-sm"
              >
                −
              </button>
              <span className="label-box">Speed({newmmsValue} mm/s)</span>
              <button
                onClick={increaseSpeed}
                disabled={speedValues.indexOf(newmmsValue) === speedValues.length - 1}
                className="btn btn-sm btn-light border rounded-circle px-2 py-1 shadow-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Right Side - Navigation Controls */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => fetchNewStrip('prev')}
              className="btn btn-sm btn-primary shadow-sm px-3"
            >
              Previous Strip
            </button>
            {!isAutoScrolling ? (
              <button onClick={startAutoScroll} className="btn btn-sm btn-secondary px-3">
                ▶ Auto Scroll
              </button>
            ) : (
              <button onClick={stopAutoScroll} className="btn btn-sm btn-danger px-3">
                ⏹ Stop Scroll
              </button>
            )}
            <button
              onClick={() => fetchNewStrip('next')}
              className="btn btn-sm btn-primary shadow-sm px-3"
            >
              Next Strip
            </button>
          </div>
        </div>
        <div className="ecg-strip-modal" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="stripview-y-axis-container">
            <svg ref={yAxisRef} width={50} height={250} />
          </div>
          <div ref={containerRef} className="stripview-scroll-container">
            <svg ref={svgRef} height={250} />
          </div>
        </div>
      </CModalBody>
    </CModal>
  )
}

export default EcgStripModal
