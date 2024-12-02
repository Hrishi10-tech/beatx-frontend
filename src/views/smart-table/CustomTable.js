import React, { useEffect, useState } from 'react';
import { CSmartTable, CFormCheck, CPagination, CPaginationItem } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilInfo } from '@coreui/icons';

const CustomTable = ({
    apiFunction,
    apiQueryParams = {},
    apiBodyParams = {},
    columns,
    searchQuery,
    pagination = { currentPage: 1, itemsPerPage: 10 },
    refresh
}) => {
    const [data, setData] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [selectedRows, setSelectedRows] = useState(new Set());
    const [currentPage, setCurrentPage] = useState(pagination.currentPage);
    const [itemsPerPage] = useState(pagination.itemsPerPage);

    const fetchData = async () => {
        try {
            const response = await apiFunction({
                ...apiQueryParams,
                currentPage,
                itemsPerPage,
                ...apiBodyParams,
            });
            setData(response.users);
            setTotalItems(response.totalCount);
        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentPage, itemsPerPage, refresh, apiQueryParams]);
    

    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setSelectedRows(new Set());
            setCurrentPage(newPage);
        }
    };

    const toggleRowSelection = (itemId) => {
        setSelectedRows((prevSelected) => {
            const newSelected = new Set(prevSelected);
            if (newSelected.has(itemId)) {
                newSelected.delete(itemId);
            } else {
                newSelected.add(itemId);
            }
            return newSelected;
        });
    };

    const filteredData = data?.filter((item) => {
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
                                onClick={(e) => e.stopPropagation()}
                            />
                        </td>
                    ),
                    role: (item) => (
                        <td style={{ fontWeight: 'bold' }}>{item.role}</td>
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
