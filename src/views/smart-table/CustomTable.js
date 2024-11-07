import React, { useEffect, useState } from 'react';
import { CSmartTable, CFormCheck, CPagination, CPaginationItem } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react'
import { cilInfo } from '@coreui/icons';

const CustomTable = ({ apiFunction, apiQueryParams = {}, apiBodyParams = {}, columns, searchQuery }) => {
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [totalItems, setTotalItems] = useState(0);
    const [selectedRows, setSelectedRows] = useState(new Set());

    const fetchData = async () => {
        try {
            const response = await apiFunction({
                page: currentPage,
                limit: itemsPerPage,
                queryParams: { ...apiQueryParams },
                bodyParams: { ...apiBodyParams },
            });
            setData(response);
            setTotalItems(10);
        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentPage, itemsPerPage, apiQueryParams, apiBodyParams]);

    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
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
    console.log(data)
  // Filter data by search query, checking username, first name, or last name
  const filteredData = data.filter((item) => {
    const searchLower = searchQuery.toLowerCase().trim();
  
    // Check if search query matches username, firstname, or lastname
    const checkUsername = item.username && item.username.toLowerCase().includes(searchLower);
    const checkFirstName = item.firstname && item.firstname.toLowerCase().includes(searchLower);
    const checkMiddleName = item.middlename && item.middlename.toLowerCase().includes(searchLower);
    const checkLastName = item.lastname && item.lastname.toLowerCase().includes(searchLower);
  
    // Return true if any of the checks match
    return checkUsername || checkFirstName || checkMiddleName|| checkLastName;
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
                                checked={selectedRows.has(item.id)} // Assuming each item has a unique 'id'
                                onChange={() => toggleRowSelection(item.id)}
                                onClick={(e) => e.stopPropagation()} // Prevent event from bubbling up to the row
                            />
                        </td>
                    ),
                    role: (item) => (
                        <td style={{ fontWeight: 'bold' }}>{item.role}</td> // Make item bold
                    ),
                    info: () => (
                        <td>
                            <CIcon icon={cilInfo} size="lg" />
                        </td>
                    ),
                }}
                tableProps={{
                    className: 'csmart-table table-header'
                }}
            />

            {/* Custom pagination layout */}
            <div className="pagination-container d-flex align-items-center justify-content-between mt-3">
                <div className="pagination-info">
                    {`${(currentPage - 1) * itemsPerPage + 1} - ${
                        Math.min(currentPage * itemsPerPage, totalItems)
                    } of ${totalItems} items`}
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
    );
};

export default CustomTable;
