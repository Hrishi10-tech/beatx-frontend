import React, { useState, useMemo, useCallback } from 'react';
import { CSmartTable, CPagination, CPaginationItem, CRow, CCol } from '@coreui/react-pro';
import { useDebounce } from '../../utils/debounce';

const CustomTable = ({
  apiFunction,
  apiQueryParams = {},
  apiBodyParams = {},
  columns,
  pagination = { currentPage: 1, itemsPerPage: 10 },
  refresh,
  scopedColumns = {},
  nonSortableColumns = [],
}) => {
  const [data, setData] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(pagination.currentPage);
  const [itemsPerPage] = useState(pagination.itemsPerPage);

  // Function to handle missing values for cells
  const getCellValue = (item, key) => {
    return item[key] === null || item[key] === undefined || item[key] === '' ? '-' : item[key];
  };

  // Debounce to avoid unnecessary re-renders
  const debouncedQueryParams = useDebounce(apiQueryParams, 300);
  const debouncedBodyParams = useDebounce(apiBodyParams, 300);

  const fetchData = useCallback(async (page = currentPage) => {
    try {
      // Avoid unnecessary state updates causing flickering
      if (
        JSON.stringify(debouncedQueryParams) !== JSON.stringify(apiQueryParams) || 
        JSON.stringify(debouncedBodyParams) !== JSON.stringify(apiBodyParams)
      ) {
        if (currentPage !== 1) {
          setCurrentPage(1);
          return; // Reset page only when query params change
        }
      }

      const response = await apiFunction({
        ...debouncedQueryParams,
        currentPage: page,
        itemsPerPage,
        ...debouncedBodyParams,
      });

      setData(response.resData);
      setTotalItems(response.totalCount);
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  }, [apiFunction, debouncedQueryParams, debouncedBodyParams, currentPage, itemsPerPage]);

  useMemo(() => {
    fetchData(currentPage);
  }, [currentPage, itemsPerPage, refresh, debouncedQueryParams, debouncedBodyParams]);


  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Memoize processed data to replace missing values once
  const processedData = useMemo(() => {
    return data.map((item) => {
      return columns.reduce((acc, col) => {
        acc[col.key] = getCellValue(item, col.key);
        return acc;
      }, { ...item });
    });
  }, [data, columns]);

  // Sorting and column logic (remains the same)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (columnKey) => {
    const direction =
      sortConfig.key === columnKey && sortConfig.direction === 'asc'
        ? 'desc'
        : 'asc';
    setSortConfig({ key: columnKey, direction });

    const sortedData = [...processedData].sort((a, b) => {
      const aValue = a[columnKey];
      const bValue = b[columnKey];
      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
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
    const isSortable = !nonSortableColumns.includes(col.key);
    const isSorted = sortConfig.key === col.key;
    let sortDirection = '';
    if (isSorted) {
      sortDirection = sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
    } else if (!sortConfig.key) {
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
    <div className="table-wrapper">
      <div className="table-container">
        <CSmartTable
          items={processedData}  // Use processed data
          columns={updatedColumns}
          scopedColumns={scopedColumns}
          tableProps={{
            className: 'csmart-table table-header',
          }}
        />
      </div>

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
    </div>
  );
};

export default CustomTable;
