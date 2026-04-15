import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { getMyRecords } from '../api/timetrack';
import Button from '../components/common/Button';
import DateRangeFilter from '../components/History/DateRangeFilter';
import { formatDate, formatTime, formatHours, isWeekend, calculateTotalHours, getFirstDayOfMonth } from '../utils/timeUtils';
import './History.css';

const History = () => {
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalHours, setTotalHours] = useState(0);

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async (startDate = null, endDate = null) => {
        setLoading(true);
        try {
            const params = {};
            if (!startDate && !endDate) {
                params.start_date = getFirstDayOfMonth();
            } else {
                if (startDate) params.start_date = startDate;
                if (endDate) params.end_date = endDate;
            }

            const data = await getMyRecords(params);
            const weekdayRecords = data
                .filter(record => !isWeekend(record.date))
                .map(record => ({
                    date: record.date,
                    day: formatDate(record.date),
                    shiftType: record.shift_type || 'Regular Shift',
                    clockIn: formatTime(record.start_time),
                    clockOut: formatTime(record.end_time),
                    totalHours: formatHours(record.hours_worked),
                    rawHours: record.hours_worked,
                }));

            setFilteredData(weekdayRecords);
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
        if (startDate || endDate) fetchRecords(startDate, endDate);
    };

    const handleClear = () => fetchRecords();

    return (
        <div className="history-page">
            <div className="history-header">
                <div className="history-header-text">
                    <h1>Time Log History</h1>
                    <p>Review and analyze your productivity metrics and attendance logs.</p>
                </div>
                <Button variant="ghost" size="md" icon={<Download size={16} />} disabled title="Export coming soon">Export</Button>
            </div>

            <DateRangeFilter onFilter={handleFilter} onClear={handleClear} />

            <div className="table-card">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--on-surface-muted)' }}>
                        Loading records...
                    </div>
                ) : filteredData.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--on-surface-muted)' }}>
                        No records found for the selected period (weekends excluded).
                    </div>
                ) : (
                    <table className="history-table">
                        <thead>
                            <tr>
                                <th>Day</th>
                                <th>Clock-In Time</th>
                                <th>Clock-Out Time</th>
                                <th>Total Hours Worked</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map((row) => (
                                <tr key={row.date}>
                                    <td>
                                        <span className="day-name">{row.day}</span>
                                        <span className="day-sub">{row.shiftType}</span>
                                    </td>
                                    <td>{row.clockIn}</td>
                                    <td>{row.clockOut}</td>
                                    <td><span className="hours-value">{row.totalHours}</span></td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan="3">Total for selected range</td>
                                <td>{formatHours(totalHours)}</td>
                            </tr>
                        </tfoot>
                    </table>
                )}
            </div>
        </div>
    );
};

export default History;
