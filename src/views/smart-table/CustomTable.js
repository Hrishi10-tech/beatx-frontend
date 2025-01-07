import React, { useEffect, useState } from 'react';
import { CSmartTable, CPagination, CPaginationItem, CRow, CCol } from '@coreui/react-pro';
import { motion } from 'framer-motion';
import { searchFilter } from '../../utils/tableFilter';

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
  nonSortableColumns = [], 
}) => {
  const [data, setData] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(pagination.currentPage);
  const [itemsPerPage] = useState(pagination.itemsPerPage);
  const [rowsToShow, setRowsToShow] = useState(0); // Number of rows to show
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' }); // Track sorting state

  const fetchData = async () => {
    try {
      const response = await apiFunction({
        ...apiQueryParams,
        currentPage,
        itemsPerPage,
        ...apiBodyParams,
      });
      setData(response.resData);
      setTotalItems(response.totalCount);
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, itemsPerPage, refresh, apiQueryParams]);

  useEffect(() => {
    // Incrementally show rows one by one with a delay
    const interval = setInterval(() => {
      setRowsToShow((prev) => {
        if (prev < data.length) return prev + 1;
        clearInterval(interval); // Stop when all rows are shown
        return prev;
      });
    }, 100); // 1 second delay between each row

    return () => clearInterval(interval);
  }, [data]);

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setRowsToShow(0); // Reset when changing pages
    }
  };

  // const filteredData = searchFilter(data, searchQuery, keys);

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

  // Row Animation Variants
  const rowVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5, // Duration for each row animation
        ease: 'easeInOut',
      },
    },
  };
  console.log(data)

  return (
    <div className="table-wrapper">
    <div className="table-container">
      <CSmartTable
        items={data.slice(0, rowsToShow).map((item) => ({
          ...item,
          _props: {
            component: motion.tr, // Use motion.tr for row animation
            variants: rowVariants,
            initial: 'hidden',
            animate: 'visible',
            exit: 'hidden',
          },
        }))}
        columns={updatedColumns}
        scopedColumns={scopedColumns}
        tableProps={{
          className: 'csmart-table table-header',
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
  </div>  
  );
};

export default CustomTable;
