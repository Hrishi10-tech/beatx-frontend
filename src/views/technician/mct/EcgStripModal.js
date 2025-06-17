import { CModal, CModalBody, CModalHeader, CModalTitle } from '@coreui/react-pro'
import React, { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'

function EcgStripModal({ isVisible, onClose, selectedStrip, cacheKeysList, entireEcgData, denoiseEnabled }) {
  const mainSvgRef = useRef()
  const stripSvgRef = useRef()
  const stripContainerRef = useRef()
  const scrollIntervalRef = useRef(null)
  const [isAutoScrolling, setIsAutoScrolling] = useState(false)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [graphRendered, setGraphRendered] = useState(true)
  const { ecgData, sampleRate, invertGraph, mmvValue, mmsValue, selectedFile } = selectedStrip
  const [data, setData] = useState([])
  const [currentFile, setCurrentFile] = useState(selectedFile)

  // Constants for display
  const MAIN_GRAPH_DURATION = 10 // Show 10 seconds in main graph
  const STRIP_HEIGHT = 70
  const MAIN_HEIGHT = 350

  useEffect(() => {
    if (selectedStrip) {
      setCurrentFile(selectedFile)
      if (Array.isArray(ecgData) && ecgData.length > 0) {
        setData(ecgData)
        setScrollPosition(0) // Reset scroll when new data loads
      }
    }
  }, [selectedStrip, ecgData, selectedFile])

  useEffect(() => {
    if (!isVisible) {
      setGraphRendered(false)
      setScrollPosition(0)
    }
  }, [isVisible])

  const startAutoScroll = () => {
    if (!stripContainerRef.current) return
    const container = stripContainerRef.current
    setIsAutoScrolling(true)
    
    scrollIntervalRef.current = setInterval(() => {
      container.scrollLeft += 2
      if (container.scrollLeft + container.clientWidth >= container.scrollWidth) {
        clearInterval(scrollIntervalRef.current)
        setIsAutoScrolling(false)
        setTimeout(() => {
          container.scrollLeft = 0
        }, 500)
      }
    }, 30)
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
      setScrollPosition(0) // Reset scroll position for new data
    }
  }

  const handleStripScroll = (event) => {
    const container = event.target
    const scrollLeft = container.scrollLeft
    const maxScroll = container.scrollWidth - container.clientWidth
    const scrollRatio = scrollLeft / maxScroll
    setScrollPosition(scrollRatio)
  }

  const renderMainGraph = () => {
    if (!isVisible || !Array.isArray(data) || data.length === 0) return

    const svg = d3.select(mainSvgRef.current)
    svg.selectAll('*').remove()

    const width = 900
    const height = MAIN_HEIGHT
    const margin = { top: 20, right: 20, bottom: 40, left: 60 }

    // Calculate which portion of data to show based on scroll position
    const totalDuration = data.length / sampleRate
    const maxStartTime = Math.max(0, totalDuration - MAIN_GRAPH_DURATION)
    const startTime = scrollPosition * maxStartTime
    const endTime = Math.min(startTime + MAIN_GRAPH_DURATION, totalDuration)
    
    const startIndex = Math.floor(startTime * sampleRate)
    const endIndex = Math.floor(endTime * sampleRate)
    const displayData = data.slice(startIndex, endIndex)

    const xScale = d3
      .scaleLinear()
      .domain([0, MAIN_GRAPH_DURATION])
      .range([margin.left, width - margin.right])

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(displayData))
      .nice()
      .range([height - margin.bottom, margin.top])

    // Add background with ECG grid pattern
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', '#fff')
      .attr('stroke', '#ddd')
      .attr('stroke-width', 1)

    // Add fine grid lines (ECG paper style)
    const gridGroup = svg.append('g').attr('class', 'grid')
    
    // Vertical grid lines
    for (let i = 0; i <= MAIN_GRAPH_DURATION * 5; i++) {
      const x = margin.left + (i * (width - margin.left - margin.right)) / (MAIN_GRAPH_DURATION * 5)
      gridGroup.append('line')
        .attr('x1', x)
        .attr('x2', x)
        .attr('y1', margin.top)
        .attr('y2', height - margin.bottom)
        .attr('stroke', i % 5 === 0 ? '#ffb3b3' : '#ffe6e6')
        .attr('stroke-width', i % 5 === 0 ? 0.8 : 0.4)
    }

    // Horizontal grid lines
    const yTicks = 20
    for (let i = 0; i <= yTicks; i++) {
      const y = margin.top + (i * (height - margin.top - margin.bottom)) / yTicks
      gridGroup.append('line')
        .attr('x1', margin.left)
        .attr('x2', width - margin.right)
        .attr('y1', y)
        .attr('y2', y)
        .attr('stroke', i % 5 === 0 ? '#ffb3b3' : '#ffe6e6')
        .attr('stroke-width', i % 5 === 0 ? 0.8 : 0.4)
    }

    // Add axes
    svg.append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).tickFormat(d => `${(startTime + d).toFixed(1)}s`))

    svg.append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(d3.axisLeft(yScale))

    // Add ECG line
    if (displayData.length > 0) {
      const lineGenerator = d3
        .line()
        .x((d, i) => xScale(i / sampleRate))
        .y((d) => yScale(invertGraph ? -d : d))
        .curve(d3.curveLinear)

      svg.append('path')
        .datum(displayData)
        .attr('fill', 'none')
        .attr('stroke', '#2E8B57')
        .attr('stroke-width', 2)
        .attr('d', lineGenerator)
    }

    svg.attr('width', width).attr('height', height)
  }

  const renderStripGraph = () => {
    if (!isVisible || !Array.isArray(data) || data.length === 0) return

    const svg = d3.select(stripSvgRef.current)
    svg.selectAll('*').remove()

    const totalDuration = data.length / sampleRate
    const pixelsPerSecond = 50 // Adjust for desired strip width
    const svgWidth = totalDuration * pixelsPerSecond
    const height = STRIP_HEIGHT
    const margin = { top: 5, right: 5, bottom: 20, left: 5 }

    const xScale = d3
      .scaleLinear()
      .domain([0, totalDuration])
      .range([margin.left, svgWidth - margin.right])

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(data))
      .nice()
      .range([height - margin.bottom, margin.top])

    // Add background
    svg.append('rect')
      .attr('width', svgWidth)
      .attr('height', height)
      .attr('fill', '#fff')
      .attr('stroke', '#ddd')
      .attr('stroke-width', 1)

    // Add simple grid
    const gridGroup = svg.append('g').attr('class', 'strip-grid')
    
    // Vertical lines every second
    for (let i = 0; i <= totalDuration; i++) {
      const x = xScale(i)
      gridGroup.append('line')
        .attr('x1', x)
        .attr('x2', x)
        .attr('y1', margin.top)
        .attr('y2', height - margin.bottom)
        .attr('stroke', '#ffe6e6')
        .attr('stroke-width', 0.5)
    }

    // Add x-axis
    svg.append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(Math.min(totalDuration, 20)).tickFormat(d => `${d}s`))
      .selectAll('text')
      .style('font-size', '10px')

    // Add ECG line
    const lineGenerator = d3
      .line()
      .x((d, i) => xScale(i / sampleRate))
      .y((d) => yScale(invertGraph ? -d : d))
      .curve(d3.curveLinear)

    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#2E8B57')
      .attr('stroke-width', 1)
      .attr('d', lineGenerator)

    // Add viewport indicator
    const totalDuration_calc = data.length / sampleRate
    const maxStartTime = Math.max(0, totalDuration_calc - MAIN_GRAPH_DURATION)
    const startTime = scrollPosition * maxStartTime
    const endTime = Math.min(startTime + MAIN_GRAPH_DURATION, totalDuration_calc)
    
    const indicatorStart = xScale(startTime)
    const indicatorEnd = xScale(endTime)
    
    svg.append('rect')
      .attr('x', indicatorStart)
      .attr('y', margin.top)
      .attr('width', indicatorEnd - indicatorStart)
      .attr('height', height - margin.top - margin.bottom)
      .attr('fill', 'rgba(64, 123, 255, 0.2)')
      .attr('stroke', '#407BFF')
      .attr('stroke-width', 1)

    svg.attr('width', svgWidth).attr('height', height)
    setGraphRendered(true)
  }

  useEffect(() => {
    renderMainGraph()
    renderStripGraph()
  }, [isVisible, data, sampleRate, invertGraph, scrollPosition])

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
          ECG Analysis View –{' '}
          <span style={{ color: '#407BFF', fontWeight: '500', fontSize: '1rem', marginLeft: '4px' }}>
            {formatSelectedFile(currentFile)}
          </span>
        </CModalTitle>
      </CModalHeader>
      <CModalBody style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
        
        {/* Top Toolbar Section */}
        <div style={{
          height: '80px',
          backgroundColor: '#f8f9fa',
          borderBottom: '2px solid #e9ecef',
          padding: '10px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            display: 'flex',
            width: '100%',
            gap: '20px',
            alignItems: 'center',
            backgroundColor: '#fff',
            padding: '10px 15px',
            borderRadius: '8px',
            border: '1px solid #dee2e6'
          }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#495057' }}>
              Analysis Tools:
            </span>
            {/* Space for your tools */}
            <div style={{ 
              display: 'flex', 
              gap: '10px', 
              alignItems: 'center',
              minWidth: '300px',
              justifyContent: 'center',
              color: '#6c757d',
              fontStyle: 'italic'
            }}>
              ECG analysis tools
            </div>
          </div>
          
          {/* <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#6c757d' }}>
              File: {currentFile ? currentFile.split('/').pop() : 'N/A'}
            </span>
          </div> */}
        </div>

        {/* Main Graph Section */}
        <div style={{
          flex: '1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
          padding: '20px',
          borderBottom: '2px solid #e9ecef'
        }}>
          <svg ref={mainSvgRef} style={{ display: 'block', border: '1px solid #ddd' }} />
        </div>

        {/* Strip Graph Section */}
        <div style={{
          height: '160px',
          backgroundColor: '#fefefe',
          padding: '10px',
          borderBottom: '1px solid #e9ecef'
        }}>
          <div style={{ marginBottom: '5px', fontSize: '12px', color: '#6c757d', textAlign: 'center' }}>
            Full ECG Strip - Scroll to navigate main view
          </div>
          <div
            ref={stripContainerRef}
            onScroll={handleStripScroll}
            style={{
              width: '100%',
              height: '90px',
              overflowX: 'auto',
              overflowY: 'hidden',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: '#fff',
              scrollbarWidth: 'thin',
            }}
          >
            <svg ref={stripSvgRef} style={{ display: 'block' }} />
          </div>
        </div>

        {/* Bottom Controls */}
        <div style={{
          height: '60px',
          backgroundColor: '#f8f9fa',
          borderTop: '1px solid #e9ecef',
          padding: '10px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '15px'
        }}>
          <button 
            onClick={() => fetchNewStrip('prev')} 
            className="btn btn-outline-primary btn-sm"
            style={{ minWidth: '100px' }}
          >
            ← Previous
          </button>
          
          {!isAutoScrolling ? (
            <button 
              onClick={startAutoScroll} 
              className="btn btn-success btn-sm"
              style={{ minWidth: '100px' }}
            >
              ▶ Auto Scroll
            </button>
          ) : (
            <button 
              onClick={stopAutoScroll} 
              className="btn btn-danger btn-sm"
              style={{ minWidth: '100px' }}
            >
              ⏹ Stop
            </button>
          )}
          
          <button  
            onClick={() => fetchNewStrip('next')} 
            className="btn btn-outline-primary btn-sm"
            style={{ minWidth: '100px' }}
          >
            Next →
          </button>
        </div>
      </CModalBody>
    </CModal>
  )
}

export default EcgStripModal