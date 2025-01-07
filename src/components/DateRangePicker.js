import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { CFormCheck, CCol, CRow } from '@coreui/react-pro';

const DateRangePicker = ({ dateRange, setDateRange }) => {
  const [startDate, endDate] = Array.isArray(dateRange) && dateRange.length === 2
    ? dateRange
    : [null, null];

  const [showDatePicker, setShowDatePicker] = useState(false);

 // Format date range in 'YYYY-MM-DD' format
 const formattedDateRange = startDate && endDate
 ? `${startDate.getFullYear()}-${(startDate.getMonth() + 1).toString().padStart(2, '0')}-${startDate.getDate().toString().padStart(2, '0')} ➔ ${endDate.getFullYear()}-${(endDate.getMonth() + 1).toString().padStart(2, '0')}-${endDate.getDate().toString().padStart(2, '0')}`
 : 'Select Date Range';

  const handleDateChange = (dates) => {
    // Map through the selected dates to ensure the time part is set to midnight (00:00:00) to avoid time zone issues
    const [start, end] = dates;
    const adjustedStart = start ? new Date(start.setHours(0, 0, 0, 0)) : null;
    const adjustedEnd = end ? new Date(end.setHours(23, 59, 59, 999)) : null;

    setDateRange([adjustedStart, adjustedEnd]);

    // Close date picker once both dates are selected
    if (adjustedEnd) {
      setShowDatePicker(false);
    }
  };

  return (
    <CRow className="mb-3">
      <CCol>
        {/* Single Input Field for Date Range */}
        <input
          type="text"
          value={formattedDateRange}
          readOnly
          className="form-control mb-2"
          onClick={() => setShowDatePicker(!showDatePicker)}
          placeholder="Select Date Range"
        />

        {/* DatePicker Component */}
        {showDatePicker && (
          <DatePicker
            selected={startDate}
            onChange={handleDateChange}
            startDate={startDate}
            endDate={endDate}
            selectsRange
            inline
            dateFormat="yyyy-MM-dd" // Display format as YYYY-MM-DD (without time)
            className="form-control"
          />
        )}
      </CCol>
    </CRow>
  );
};

export default DateRangePicker;
