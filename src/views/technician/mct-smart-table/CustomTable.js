import React, { useCallback, useContext, useEffect, useState } from 'react'
import { CSmartTable, CPagination, CPaginationItem, CRow, CCol, } from '@coreui/react-pro'
import { toast } from 'sonner'

const CustomTable = ({
  apiFunction,
  apiQueryParams = {},
  apiBodyParams = {},
  columns,
  searchQuery,
  pagination = { currentPage: 1, itemsPerPage: 10 },
  refresh,
  scopedColumns = {},
  nonSortableColumns = [],
  monitoringStatus,
  updatedReportData,
  onUpdateReportStatus,
}) => {
  const [data, setData] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [currentPage, setCurrentPage] = useState(pagination.currentPage)
  const [itemsPerPage] = useState(pagination.itemsPerPage)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const [key, setKey] = useState(0)

  const fetchData = async () => {
    console.log('apiqeuryparams', apiQueryParams)
    try {
      const response = await apiFunction({
        ...apiQueryParams,
        currentPage,
        itemsPerPage,
        ...apiBodyParams,
        ...(monitoringStatus ? { monitoringStatus } : {}),
        searchQuery,
      })
      console.log('mct in customtable', response.patients)
      setData(response.patients)
      setKey((prev) => prev + 1)
      setTotalItems(response.totalCount)
    } catch (error) {
      console.error('Failed to fetch data', error)
    }
  }

  const updateReportStatus = useCallback ((studyId, status) => {
    console.log('studyId, status', studyId, status)
    setData((prevData) =>
      prevData.map((patient) => {
        if (patient.studyId === studyId) {
          return {
            ...patient,
            reportStatus: status,
            reportCount: Number(patient.reportCount) + 1,
          };
        }
        return patient;
      })
    );
  }, []);

  // Pass the function only once when component mounts
  useEffect(() => {
    if (onUpdateReportStatus) {
      onUpdateReportStatus(updateReportStatus);
    }
  }, [updateReportStatus]);

  useEffect(() => {
    fetchData()
  }, [currentPage, itemsPerPage, refresh, apiQueryParams, monitoringStatus])

  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage)
    }
  }

  const filteredData = data?.filter((item) => {
    const searchLower = searchQuery.toLowerCase().trim()
    return (
      item.fullname && item.fullname.toLowerCase().includes(searchLower)
      // item.firstname && item.firstname.toLowerCase().includes(searchLower) ||
      // item.middlename && item.middlename.toLowerCase().includes(searchLower)
    )
  })

  // Sorting logic
  const handleSort = (columnKey) => {
    const direction =
      sortConfig.key === columnKey && sortConfig.direction === 'asc'
        ? 'desc'
        : 'asc';
    setSortConfig({ key: columnKey, direction });

    // Sort the data based on the selected column and direction
    const sortedData = [...data].sort((a, b) => {
      const aValue = a[columnKey];
      const bValue = b[columnKey];
      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    // const sortedData = direction === 'asc' ? [...data] : [...data].reverse();
    setData(sortedData);
  };
  const updatedColumns = columns.map((col) => {
    if (col.subColumns) {
      return {
        ...col,
        label: (
          <>
            {col.label}
            <div
              style={{
                fontSize: '12px',
                fontWeight: 'bold',
                display: 'flex',
                flexDirection: 'row',
                gap: '10px',
              }}
            >
              {col.subColumns.map((subCol) => (
                <span key={subCol.key}>{subCol.label}</span>
              ))}
            </div>
          </>
        ),
      };
    }
  
    const isSortable = !nonSortableColumns.includes(col.key); // Check non-sortable columns
    const isSorted = sortConfig.key === col.key;
    let sortDirection = '';
    if (isSorted) {
      sortDirection = sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
    } else if (!sortConfig.key) {
      // Default symbol when no sorting is applied
      sortDirection = ' ↑';
    }
  
    return {
      ...col,
      label: isSortable ? (
        <span
          onClick={() => handleSort(col.key)}
          style={{
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            userSelect: 'none',
          }}
        >
          {col.label}
          {sortDirection && <span style={{ marginLeft: '5px' }}>{sortDirection}</span>}
        </span>
      ) : (
        col.label
      ),
    };
  });


  return (
    <>
      <div className="table-containernew">
        <CSmartTable
          key={key}
          items={filteredData}
          columns={updatedColumns}
          scopedColumns={scopedColumns}
          tableProps={{
            className: 'csmart-table table-header',
            // style: {
            //   'thead th': {
            //     backgroundColor: '#f8f9fa',
            //   },
            // },
          }}
        />
      </div>

      {/* Pagination container */}
      <div className="pagination-container">
        <CRow className="pagination-row">
          <CCol>
            <div className="pagination-info">
              {`${(currentPage - 1) * itemsPerPage + 1} - ${Math.min(
                currentPage * itemsPerPage,
                totalItems
              )} of ${totalItems} items`}
            </div>
          </CCol>
          <CCol className="pagination-buttons">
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
          </CCol>
        </CRow>
      </div>
    </>
  )
}

export default CustomTable
