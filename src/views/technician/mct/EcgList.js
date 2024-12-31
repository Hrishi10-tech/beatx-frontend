import { Divide } from 'lucide-react'
import { useState } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CCardHeader,
  CTable,
  CTableHead,
  CTableBody,
  CTableRow,
  CTableDataCell,
  CContainer,
  CPagination,
  CPaginationItem,
} from '@coreui/react-pro'
import axios from 'axios'
import React from 'react'
import { format } from 'date-fns'
import { useLocation, useNavigate } from 'react-router-dom'
import { getECGFile } from '../../../service/technician'

import useEcgValue from '../../../hooks/useEcgValue'
import { formatTimestamp } from '../../../utils/Utility'

const EcgList = () => {
  const user = localStorage.getItem('username')
  const navigate = useNavigate()
  const location = useLocation()
  const { EcgList = [], patientData } = location.state || {}
  const patientId = patientData.patientId
  const physicianId = patientData.physicianId

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30; 
  const totalItems = EcgList.length;
  const totalPages = Math.ceil(EcgList.length / itemsPerPage);

  // Function to extract and format the timestamp from the file path

  const fetchS3File = async (signedUrl) => {
    try {
      const response = await axios.get(signedUrl, { responseType: 'text' })
      // console.log('File Content:', response);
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
  // fetching Ecg Value and redirect to graph page
  const fetchEcgValues = async (index, patientId) => {
    const { addEcgValue, getEcgValue } = useEcgValue()

    // Define the batch size and calculate range
    const batchSize = 3

    const startIndex = Math.max(0, index)
    const endIndex = Math.min(index + batchSize, EcgList.length)

    try {
      // Prepare cache keys for the selected range
      const cacheKeys = EcgList.slice(startIndex, endIndex).map((ecg, offsetIndex) => `${ecg}`)
      console.log(cacheKeys)

      // Fetch cached values
      const cachedValues = await Promise.all(cacheKeys.map((key) => getEcgValue(key)))

      // Check if all values are cached
      if (cachedValues.every((value) => value !== null)) {
        console.log('Using cached ECG values')
        navigate(`/technician/mct/view/graph`, {
          state: {
            ecgValues: cachedValues,
            patientData,
            cacheKeys,
            EcgList,
          },
        })
        return
      }

      // Fetch missing data from backend
      const fetchPromises = cacheKeys.map((key, offsetIndex) => {
        if (!cachedValues[offsetIndex]) {
          const currentIndex = startIndex + offsetIndex
          if (currentIndex < EcgList.length) {
            return fetchEcgFileData(EcgList[currentIndex], patientId)
          }
        }
        return null
      })

      const fetchedData = await Promise.all(
        fetchPromises.map((promise) => (promise ? promise : Promise.resolve(null))),
      )

      // Cache the fetched data
      fetchedData.forEach(async (data, offsetIndex) => {
        if (data) {
          await addEcgValue(cacheKeys[offsetIndex], data)
        }
      })

      // Combine cached and fetched data
      const finalData = fetchedData.map((data, index) => data || cachedValues[index])

      // Navigate to the graph view
      navigate(`/technician/mct/view/graph`, {
        state: {
          ecgValues: finalData,
          patientData,
          cacheKeys,
          EcgList
        },
      })
    } catch (error) {
      console.error('Error fetching ECG values:', error)
    }
  }

  // Paginated data
  const paginatedEcgList = EcgList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const thirdIndex = Math.ceil(paginatedEcgList.length / 3);
  const leftColumn = paginatedEcgList.slice(0, thirdIndex);
  const middleColumn = paginatedEcgList.slice(thirdIndex, 2 * thirdIndex);
  const rightColumn = paginatedEcgList.slice(2 * thirdIndex);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <CCard className="rounded-content-card">
      <CCardHeader>
        <h5>{user}</h5>
      </CCardHeader>
      <CCardBody className="animated-content">
        <CContainer className="w-full">
          <CTable striped>
            <CTableBody>
              {/* {paginatedEcgList.map((ecgPath, index) => (
                <CTableRow key={index}>
                  <CTableDataCell className="text-center">
                    <span style={{ marginRight: '14px' }}>
                      {`${formatTimestamp(ecgPath)} ecg.txt`}
                    </span>
                    <CButton
                      color="secondary"
                      shape="rounded-pill"
                      onClick={
                        () => fetchEcgValues(index, patientId)
                        // navigate('/technician/mct/view/graph')
                      }
                    >
                      View
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              ))} */}

              <CTableRow>
                {[leftColumn, middleColumn, rightColumn].map((column, colIndex) => (
                  <CTableDataCell
                    key={colIndex}
                    className="text-left"
                    style={{ verticalAlign: 'top', width: '33.33%', padding: '10px' }}
                  >
                    {column.map((ecgPath, index) => (
                      <div
                        key={index}
                        className="d-flex justify-content-between align-items-center mb-2"
                        style={{
                          backgroundColor: index % 2 === 0 ? '#f9f9f9' : '#ffffff',
                          padding: '10px',
                          borderRadius: '5px',
                        }}
                      >
                        <span>{`${formatTimestamp(ecgPath)} ecg.txt`}</span>
                        <CButton
                          color="secondary"
                          shape="rounded-pill"
                          onClick={() => fetchEcgValues(index + colIndex * thirdIndex, patientId)}
                        >
                          View
                        </CButton>
                      </div>
                    ))}
                  </CTableDataCell>
                ))}
              </CTableRow>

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
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </CPaginationItem>
            <CPaginationItem
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </CPaginationItem>
          </CPagination>
        </div>

      </CCardBody>
    </CCard>
  )
}

export default EcgList
