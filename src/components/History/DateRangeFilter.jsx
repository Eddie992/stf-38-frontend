import React from 'react';
import usePersistedState from '../../hooks/usePersistedState';
import Card from '../common/Card';
import Button from '../common/Button';
import './DateRangeFilter.css';

const DateRangeFilter = ({ onFilter, onClear }) => {
    // Persist the date filter state across navigation
    const [startDate, setStartDate] = usePersistedState('history-start-date', '2024-01-15');
    const [endDate, setEndDate] = usePersistedState('history-end-date', '2024-01-19');

    const handleFilter = () => {
        onFilter({ startDate, endDate });
    };

    const handleClear = () => {
        setStartDate('');
        setEndDate('');
        onClear();
    };

    return (
        <Card className="filter-card-container">
            <div className="filter-row">
                <div className="filter-group">
                    <label htmlFor="startDate">Start Date</label>
                    <input
                        type="date"
                        id="startDate"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="form-input"
                    />
                </div>
                <div className="filter-group">
                    <label htmlFor="endDate">End Date</label>
                    <input
                        type="date"
                        id="endDate"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="form-input"
                    />
                </div>
                <div className="filter-actions">
                    <Button variant="primary" onClick={handleFilter}>Filter</Button>
                    <Button variant="ghost" onClick={handleClear}>Clear</Button>
                </div>
            </div>
        </Card>
    );
};

export default DateRangeFilter;
