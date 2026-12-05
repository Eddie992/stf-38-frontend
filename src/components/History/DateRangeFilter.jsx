import React from 'react';
import usePersistedState from '../../hooks/usePersistedState';
import Button from '../common/Button';
import './DateRangeFilter.css';

/** Inline date-range toolbar for the Time logs panel. Dates persist for the browser session. */
const DateRangeFilter = ({ onFilter, onClear }) => {
    const [startDate, setStartDate] = usePersistedState('history-start-date', '');
    const [endDate, setEndDate] = usePersistedState('history-end-date', '');

    const handleFilter = (e) => {
        e.preventDefault();
        onFilter({ startDate, endDate });
    };

    const handleClear = () => {
        setStartDate('');
        setEndDate('');
        onClear();
    };

    return (
        <form className="range-filter" onSubmit={handleFilter} aria-label="Date range">
            <div className="range-filter-field">
                <label htmlFor="startDate">Start date</label>
                <input
                    type="date"
                    id="startDate"
                    value={startDate}
                    max={endDate || undefined}
                    onChange={(e) => setStartDate(e.target.value)}
                />
            </div>
            <div className="range-filter-field">
                <label htmlFor="endDate">End date</label>
                <input
                    type="date"
                    id="endDate"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                />
            </div>
            <div className="range-filter-actions">
                <Button variant="black" size="sm" type="submit" disabled={!startDate && !endDate}>Apply</Button>
                <button type="button" className="q-link" onClick={handleClear}>Clear</button>
            </div>
        </form>
    );
};

export default DateRangeFilter;
