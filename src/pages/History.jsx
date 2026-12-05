import React, { useState, useEffect, useMemo } from 'react';
import { Download } from 'lucide-react';
import { getMyRecords } from '../api/timetrack';
import Button from '../components/common/Button';
import DateRangeFilter from '../components/History/DateRangeFilter';
import { formatShortDay, summarizeLogs } from '../components/History/timeLogSummary';
import { formatTime, formatHours, isWeekend, calculateTotalHours, getFirstDayOfMonth } from '../utils/timeUtils';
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
                    day: formatShortDay(record.date),
                    shiftType: record.shift_type || '',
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

    const summary = useMemo(() => summarizeLogs(filteredData), [filteredData]);

    return (
        <div className="q-page history-page">
            <div className="history-header">
                <div className="q-page-header">
                    <h1>Time logs</h1>
                    <p>Your clock-in and clock-out times. Weekends are not shown.</p>
                </div>
                <Button variant="ghost" size="sm" icon={<Download size={14} />} disabled>Export</Button>
            </div>

            <section className="q-panel history-panel" aria-label="Time logs">
                <DateRangeFilter onFilter={handleFilter} onClear={handleClear} />

                {loading ? (
                    <p className="q-empty">Loading time logs...</p>
                ) : filteredData.length === 0 ? (
                    <p className="q-empty">No time logs in this range. Pick other dates or clear the filter.</p>
                ) : (
                    <>
                        <dl className="history-summary" aria-label="Summary">
                            <div>
                                <dt className="q-stat-label">Days worked</dt>
                                <dd className="q-stat-value">{summary.daysWorked}</dd>
                            </div>
                            <div>
                                <dt className="q-stat-label">Total hours</dt>
                                <dd className="q-stat-value">{formatHours(totalHours)}</dd>
                            </div>
                            <div>
                                <dt className="q-stat-label">Average per day</dt>
                                <dd className="q-stat-value">{formatHours(summary.averageHours)}</dd>
                            </div>
                        </dl>

                        <div className="q-table-wrap">
                            <table className="q-table history-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Day</th>
                                        <th scope="col">Clock-in</th>
                                        <th scope="col">Clock-out</th>
                                        <th scope="col" className="history-hours">Hours</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.map((row) => (
                                        <tr key={row.date}>
                                            <td>
                                                <span className="history-day">{row.day}</span>
                                                {row.shiftType && <span className="history-day-sub">{row.shiftType}</span>}
                                            </td>
                                            <td className="q-num">{row.clockIn}</td>
                                            <td className="q-num">{row.clockOut}</td>
                                            <td className="q-num history-hours">{row.totalHours}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan="3">Total for selected range</td>
                                        <td className="q-num history-hours">{formatHours(totalHours)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </>
                )}
            </section>
        </div>
    );
};

export default History;
