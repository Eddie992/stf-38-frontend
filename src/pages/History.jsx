import React, { useState, useEffect } from 'react';
import { getMyRecords } from '../api/timetrack';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import DateRangeFilter from '../components/History/DateRangeFilter';
import { formatDate, formatTime, formatHours, isWeekend, calculateTotalHours, getFirstDayOfMonth } from '../utils/timeUtils';
import './History.css';

const HISTORY_COLUMNS = [
    { header: 'Day', accessor: 'day', className: 'font-medium' },
    { header: 'Clock-in Time', accessor: 'clockIn', className: 'text-blue' },
    { header: 'Clock-out Time', accessor: 'clockOut', className: 'text-blue' },
    { header: 'Total Hours Worked', accessor: 'totalHours' },
];

const History = () => {
    const [records, setRecords] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalHours, setTotalHours] = useState(0);

    // Fetch initial data (current month) on mount
    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async (startDate = null, endDate = null) => {
        setLoading(true);
        try {
            const params = {};

            // Default to current month if no dates provided
            if (!startDate && !endDate) {
                params.start_date = getFirstDayOfMonth();
            } else {
                if (startDate) params.start_date = startDate;
                if (endDate) params.end_date = endDate;
            }

            const data = await getMyRecords(params);

            // Filter out weekends and format data for table
            const weekdayRecords = data
                .filter(record => !isWeekend(record.date))
                .map(record => ({
                    day: formatDate(record.date),
                    clockIn: formatTime(record.start_time),
                    clockOut: formatTime(record.end_time),
                    totalHours: formatHours(record.hours_worked),
                }));

            setRecords(data);
            setFilteredData(weekdayRecords);

            // Calculate total hours
            const total = calculateTotalHours(data.filter(r => !isWeekend(r.date)));
            setTotalHours(total);
        } catch (error) {
            console.error('Failed to fetch records:', error);
            setFilteredData([]);
            setTotalHours(0);
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = ({ startDate, endDate }) => {
        if (startDate || endDate) {
            fetchRecords(startDate, endDate);
        }
    };

    const handleClear = () => {
        // Reset to current month
        fetchRecords();
    };

    const tableFooter = (
        <tr>
            <td colSpan="3"><strong>Total for selected range</strong></td>
            <td><strong>{formatHours(totalHours)}</strong></td>
        </tr>
    );

    return (
        <div className="history-page">
            <div className="history-header">
                <h1>Time Log History</h1>
                <Button variant="primary" size="md">Export Data</Button>
            </div>

            <div className="mb-6">
                <DateRangeFilter onFilter={handleFilter} onClear={handleClear} />
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                    Loading records...
                </div>
            ) : filteredData.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                    No records found for the selected period (weekends excluded)
                </div>
            ) : (
                <Table
                    columns={HISTORY_COLUMNS}
                    data={filteredData}
                    footer={tableFooter}
                />
            )}
        </div>
    );
};

export default History;
