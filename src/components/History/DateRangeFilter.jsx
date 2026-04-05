import React from 'react';
import usePersistedState from '../../hooks/usePersistedState';
import Button from '../common/Button';

const DateRangeFilter = ({ onFilter, onClear }) => {
    const [startDate, setStartDate] = usePersistedState('history-start-date', '');
    const [endDate, setEndDate] = usePersistedState('history-end-date', '');

    const handleFilter = () => {
        onFilter({ startDate, endDate });
    };

    const handleClear = () => {
        setStartDate('');
        setEndDate('');
        onClear();
    };

    return (
        <div className="filter-card">
            <div className="filter-group">
                <label htmlFor="startDate">Start Date</label>
                <input
                    type="date"
                    id="startDate"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />
            </div>
            <div className="filter-group">
                <label htmlFor="endDate">End Date</label>
                <input
                    type="date"
                    id="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />
            </div>
            <div className="filter-actions">
                <Button variant="primary" onClick={handleFilter}>Filter</Button>
                <Button variant="ghost" onClick={handleClear}>Clear</Button>
            </div>
        </div>
    );
};

export default DateRangeFilter;
