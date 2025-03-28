import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { CSmartTable, CPagination, CPaginationItem, CRow, CCol } from '@coreui/react-pro';
import { useDebounce } from '../../utils/debounce';
import { Data } from '@react-google-maps/api';

const CustomTable = ({
  apiFunction,
  apiQueryParams = {},
  apiBodyParams = {},
  columns,
  pagination = { currentPage: 1, itemsPerPage: 10 },
  refresh,
  scopedColumns = {},
  nonSortableColumns = [],
  onUpdateReportStatus,
  stickyColumns=[],
  enableSelectAll = false,
  selectedIds = new Set(),
  serialNumbers = new Map(),
  onSelectionChange = () => {},
tableName
}) => {
  const [data, setData] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(pagination.currentPage);
  const [itemsPerPage] = useState(pagination.itemsPerPage);
  const [prevParams, setPrevParams] = useState({});
  const [key, setKey] = useState(0);
  const tableRef = useRef(null); // Ref for the table

  // Function to handle missing values for cells
  const getCellValue = (item, key) => {
    return item[key] === null || item[key] === undefined || item[key] === '' ? '-' : item[key];
  };
  // Function to fetch data
  const fetchData = async (page) => {
    try {
      const response = await apiFunction({
        ...apiQueryParams,
        currentPage: page,
        itemsPerPage,
        ...apiBodyParams,
      });

      setData(response.resData);
      setKey((prev) => prev + 1);
      setTotalItems(response.totalCount);
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };
  const calculateCumulativeWidths = () => {
    const table = tableRef.current;
    if (!table) return [];
  
    const headers = table.querySelectorAll('th');
    const cumulativeWidths = [];
  
    let cumulativeWidth = 0;
  
    headers.forEach((header, index) => {
      const width = header.offsetWidth;
      cumulativeWidths[index] = cumulativeWidth;
      cumulativeWidth += width;
    });
    return cumulativeWidths;
  };
  const makeStickyColumns = () => {
    const table = tableRef.current;
    if (!table) return;
  
    const headers = table.querySelectorAll('th');
    const rows = table.querySelectorAll('tbody tr');
    const cumulativeWidths = calculateCumulativeWidths();
  
    headers.forEach((header, index) => {
      if (stickyColumns.includes(index)) {
        // Set left position for sticky headers
        header.style.left = `${cumulativeWidths[index]}px`;
  
        // Set left position for corresponding data cells
        rows.forEach((row) => {
          const cell = row.querySelector(`td:nth-child(${index + 1})`);
          if (cell) {
            cell.style.left = `${cumulativeWidths[index]}px`;
            cell.classList.add('sticky-column'); // Add sticky class to data cells
          }
        });
      }
    });
  };
  useEffect(() => {
    const timeout = setTimeout(() => {
      makeStickyColumns();
    }, 100); // Allow time for layout stabilization
  
    return () => clearTimeout(timeout);
  }, [data]);
  
  useEffect(() => {
    const handleResize = () => {
      makeStickyColumns(); // Recalculate when window resizes
    };
  
    const handleScroll = () => {
      makeStickyColumns(); // Recalculate when scrolling
    };
  
    window.addEventListener("resize", handleResize);
  
    // Apply scroll listener to the table's parent container (adjust selector as needed)
    const tableContainer = tableRef.current?.parentElement;
    if (tableContainer) {
      tableContainer.addEventListener("scroll", handleScroll);
    }
  
    return () => {
      window.removeEventListener("resize", handleResize);
      if (tableContainer) {
        tableContainer.removeEventListener("scroll", handleScroll);
      }
    };
  }, [data]);
  

  const updateReportStatus = useCallback((studyId, status) => {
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

  useEffect(() => {
    if (onUpdateReportStatus) {
      onUpdateReportStatus(updateReportStatus);
    }
  }, [updateReportStatus]);

  // Function to check if parameters (excluding page & limit) have changed
  const hasSignificantParamChange = (prev, current) => {
    const prevFiltered = { ...prev };
    const currentFiltered = { ...current };

    // Remove `currentPage` and `itemsPerPage`
    delete prevFiltered.currentPage;
    delete prevFiltered.itemsPerPage;
    delete currentFiltered.currentPage;
    delete currentFiltered.itemsPerPage;

    return JSON.stringify(prevFiltered) !== JSON.stringify(currentFiltered);
  };

  // Effect to reset `currentPage` only if significant params change
  useEffect(() => {
    if (hasSignificantParamChange(prevParams, { ...apiQueryParams, ...apiBodyParams })) {
      setCurrentPage(1);
    }
    setPrevParams({ ...apiQueryParams, ...apiBodyParams });
  }, [apiQueryParams, apiBodyParams, refresh]);

  // Effect to fetch data when `currentPage` or `refresh` changes
  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage, refresh, apiQueryParams]);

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

  // Sorting and column logic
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
  const handleSelectAll = () => {
    const newSelectedIds = new Set(selectedIds);
    const newSerialNumbers = new Map(serialNumbers);
    
    // Check if all current page items are already selected
    const allSelected = data.every(item => newSelectedIds.has(item.id));
    
    data.forEach(item => {
      if (allSelected) {
        newSelectedIds.delete(item.id);
        newSerialNumbers.delete(item.id);
      } else if (!newSelectedIds.has(item.id)) {
        newSelectedIds.add(item.id);
        newSerialNumbers.set(item.id, item.serialNumber);
      }
    });
    
    onSelectionChange(newSelectedIds, newSerialNumbers);
  };
  const handleRowSelect = (id, serialNumber) => {
    const newSelectedIds = new Set(selectedIds);
    const newSerialNumbers = new Map(serialNumbers);
    
    if (newSelectedIds.has(id)) {
      newSelectedIds.delete(id);
      newSerialNumbers.delete(id);
    } else {
      newSelectedIds.add(id);
      newSerialNumbers.set(id, serialNumber);
    }
    
    onSelectionChange(newSelectedIds, newSerialNumbers);
  };

  // Clear selections when data refreshes
  useEffect(() => {
    onSelectionChange(new Set(), new Map());
  }, [refresh]);
  const allOnPageSelected = data.length > 0 && 
                          data.every(item => selectedIds.has(item.id));
  const updatedColumns = columns.map((col, index) => {
    if (col.key === 'select') {
      return {
        ...col,
        label: enableSelectAll ? (
          <input
          type='checkbox'
            checked={allOnPageSelected}
            indeterminate={!allOnPageSelected && 
                         data.some(item => selectedIds.has(item.id))}
            onChange={handleSelectAll}
          />
        ) : col.label,
        _props: { className: tableName === "device" ? "" : "sticky-header" }
      };
    }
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
    const isSticky = col._props?.className === 'sticky-header';
    return {
      ...col,
      _props: {
        className: isSticky ? 'sticky-header' : '', // Ensure the sticky class is applied
      },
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
  const processedScopedColumns = {
    ...scopedColumns,
    select: (item) => (
      <td>
        <input
          type="checkbox"
          checked={selectedIds.has(item.id)}
          onChange={() => handleRowSelect(item.id, item.serialNumber)}
        />
      </td>
    )
  };

  return (
    <div className="table-wrapper">
      <div className="table-container">
        <CSmartTable
          key={key}
          items={processedData} // Use processed data
          columns={updatedColumns}
          scopedColumns={processedScopedColumns}
          tableProps={{
            className: 'csmart-table table-header',
            ref: tableRef, // Attach the ref to the table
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
                className="c-pagination-item"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </CPaginationItem>
              <CPaginationItem
                className="c-pagination-item"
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