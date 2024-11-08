// src/components/CustomTable.js
import React, { useEffect, useState } from 'react';
import { CSmartTable, CFormCheck, CPagination, CPaginationItem } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilInfo } from '@coreui/icons';

const CustomTable = ({
    apiFunction,                  // Dynamic API function passed from parent
    apiQueryParams = {},          // API query parameters (pagination, search query, etc.)
    apiBodyParams = {},           // API body parameters (if any)
    columns,                      // Table columns
    searchQuery,                  // Search query for filtering data
    pagination = { currentPage: 1, itemsPerPage: 10 },  // Default pagination
}) => {
    const [data, setData] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [selectedRows, setSelectedRows] = useState(new Set());

    const fetchData = async () => {
        try {
            console.log(apiQueryParams)
            const response = await apiFunction({ ...apiQueryParams, ...pagination, ...apiBodyParams }); // Pass parameters dynamically
            console.log(response)
            setData(response.users); // Assuming response has users data
            setTotalItems(response.totalCount); // Assuming response has total count
        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    };

    useEffect(() => {
        console.log("API Query Params:", apiQueryParams); 
        fetchData();
    }, [pagination.currentPage,pagination.itemsPerPage,apiQueryParams]); // Re-fetch data when params change

    const totalPages = Math.ceil(totalItems / pagination.itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setSelectedRows(new Set()); // Clear selected rows when changing page
            pagination.currentPage = newPage;
            fetchData();
        }
    };

    const toggleRowSelection = (itemId) => {
        setSelectedRows((prevSelected) => {
            const newSelected = new Set(prevSelected);
            if (newSelected.has(itemId)) {
                newSelected.delete(itemId); // Deselect if already selected
            } else {
                newSelected.add(itemId); // Select if not selected
            }
            return newSelected;
        });
    };

    // Filter data by search query
    const filteredData = data.filter((item) => {
        const searchLower = searchQuery.toLowerCase().trim();
        return (
            item.username && item.username.toLowerCase().includes(searchLower) ||
            item.firstname && item.firstname.toLowerCase().includes(searchLower) ||
            item.middlename && item.middlename.toLowerCase().includes(searchLower) ||
            item.lastname && item.lastname.toLowerCase().includes(searchLower)
        );
    });

    return (
        <div className="table-container">
            <CSmartTable
                items={filteredData}
                columns={columns}
                scopedColumns={{
                    select: (item) => (
                        <td>
                            <CFormCheck
                                checked={selectedRows.has(item.id)}
                                onChange={() => toggleRowSelection(item.id)}
                                onClick={(e) => e.stopPropagation()} // Prevent event from bubbling up
                            />
                        </td>
                    ),
                    role: (item) => (
                        <td style={{ fontWeight: 'bold' }}>{item.role}</td> // Example of scoped column
                    ),
                    info: () => (
                        <td>
                            <CIcon icon={cilInfo} size="lg" />
                        </td>
                    ),
                }}
                tableProps={{
                    className: 'csmart-table table-header',
                }}
            />

            {/* Custom Pagination Layout */}
            <div className="pagination-container d-flex align-items-center justify-content-between mt-3">
                <div className="pagination-info">
                    {`${(pagination.currentPage - 1) * pagination.itemsPerPage + 1} - ${
                        Math.min(pagination.currentPage * pagination.itemsPerPage, totalItems)
                    } of ${totalItems} items`}
                </div>

                <CPagination align="end">
                    <CPaginationItem
                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                        disabled={pagination.currentPage === 1}
                    >
                        Previous
                    </CPaginationItem>
                    <CPaginationItem
                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                        disabled={pagination.currentPage === totalPages}
                    >
                        Next
                    </CPaginationItem>
                </CPagination>
            </div>
        </div>
    );
};

export default CustomTable;
