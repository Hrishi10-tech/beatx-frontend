import React, { useEffect, useState } from 'react'
import { CSmartTable, CFormCheck, CPagination, CPaginationItem, CSpinner } from '@coreui/react-pro'
import { searchFilter } from '../../utils/tableFilter'

const CustomTable = ({
  apiFunction,
  apiQueryParams = {},
  apiBodyParams = {},
  columns,
  searchQuery,
  keys,
  pagination = { currentPage: 1, itemsPerPage: 10 },
  refresh,
  scopedColumns = {},
}) => {
  console.log(refresh)
  const [data, setData] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [selectedRows, setSelectedRows] = useState(new Set())
  const [currentPage, setCurrentPage] = useState(pagination.currentPage)
  const [itemsPerPage] = useState(pagination.itemsPerPage)


  const fetchData = async () => {
    try {
     
      const response = await apiFunction({
        ...apiQueryParams,
        currentPage,
        itemsPerPage,
        ...apiBodyParams,
      })
      console.log(response)
      setData(response.resData)
      setTotalItems(response.totalCount)
    } catch (error) {
      console.error('Failed to fetch data', error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [currentPage, itemsPerPage, refresh, apiQueryParams])

  const totalPages = Math.ceil(totalItems / itemsPerPage)

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setSelectedRows(new Set())
      setCurrentPage(newPage)
    }
  }

  const toggleRowSelection = (itemId) => {
    setSelectedRows((prevSelected) => {
      const newSelected = new Set(prevSelected)
      if (newSelected.has(itemId)) {
        newSelected.delete(itemId)
      } else {
        newSelected.add(itemId)
      }
      return newSelected
    })
  }

  const filteredData = searchFilter(data, searchQuery, keys)
 // Add subColumns to the main header
  const updatedColumns = columns.map(col => {
    if (col.subColumns) {
      return {
        ...col,
        label: (
          <>
            {col.label}
            <div  style={{ fontSize: '12px', fontWeight: 'bold', display: 'flex', flexDirection: 'row', gap: '10px' }}>
              {col.subColumns.map(subCol => (
                <span key={subCol.key}>{subCol.label}</span>
              ))}
            </div>
          </>
        ),
      };
    }
    return col;
  });
  return (
  <>  
  <div className="table-container">

      
<CSmartTable
  items={data}
  columns={updatedColumns}
  scopedColumns={scopedColumns}
  tableProps={{
    className: 'csmart-table table-header',
  }}
/>

<div className="pagination-container d-flex align-items-center justify-content-between mt-3">
  <div className="pagination-info">
    {`${(currentPage - 1) * itemsPerPage + 1} - ${Math.min(
      currentPage * itemsPerPage,
      totalItems,
    )} of ${totalItems} items`}
  </div>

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
</div>
  </>
  )  
   
  
}

export default CustomTable
