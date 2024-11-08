import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { CFormCheck, CCol, CRow } from '@coreui/react-pro';

const DateRangePicker = ({ dateRange, setDateRange }) => {
  const [startDate, endDate] = Array.isArray(dateRange) && dateRange.length === 2 ? dateRange : [null, null];
  const [showDatePicker, setShowDatePicker] = useState(false);

  const formattedDateRange = startDate && endDate
    ? `${startDate.toLocaleDateString('en-GB')} ➔ ${endDate.toLocaleDateString('en-GB')}`
    : 'Select Date Range';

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
            onChange={(dates) => {
              setDateRange(dates);
              if (dates[1]) {
                setShowDatePicker(false); // Close DatePicker after end date is selected
              }
            }}
            startDate={startDate}
            endDate={endDate}
            selectsRange
            inline
            dateFormat="dd/MM/yyyy"
            className="form-control"
          />
        )}
      </CCol>
    </CRow>
  );
};

export default DateRangePicker;
