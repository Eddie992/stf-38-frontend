import React from 'react';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import DateRangeFilter from '../components/History/DateRangeFilter';
import './History.css';

const HISTORY_COLUMNS = [
    { header: 'Day', accessor: 'day', className: 'font-medium' },
    { header: 'Clock-in Time', accessor: 'clockIn', className: 'text-blue' },
    { header: 'Clock-out Time', accessor: 'clockOut', className: 'text-blue' },
    { header: 'Total Hours Worked', accessor: 'totalHours' },
];

const MOCK_HISTORY_DATA = [
    { day: 'Monday, Jan 15', clockIn: '09:00 AM', clockOut: '05:30 PM', totalHours: '8h 30m' },
    { day: 'Tuesday, Jan 16', clockIn: '09:15 AM', clockOut: '05:45 PM', totalHours: '8h 30m' },
    { day: 'Wednesday, Jan 17', clockIn: '08:50 AM', clockOut: '05:00 PM', totalHours: '8h 10m' },
    { day: 'Thursday, Jan 18', clockIn: '09:00 AM', clockOut: '05:00 PM', totalHours: '8h 00m' },
    { day: 'Friday, Jan 19', clockIn: '09:30 AM', clockOut: '04:30 PM', totalHours: '7h 00m' },
];

const History = () => {
    const handleFilter = () => { console.log('Filtering...'); };
    const handleClear = () => { console.log('Clearing...'); };

    const tableFooter = (
        <tr>
            <td colSpan="3">Total for selected range</td>
            <td><strong>40h 10m</strong></td>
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

            <Table
                columns={HISTORY_COLUMNS}
                data={MOCK_HISTORY_DATA}
                footer={tableFooter}
            />
        </div>
    );
};

export default History;
