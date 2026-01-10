import React from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import './DateRangeFilter.css'; // Optional: if we need specific styles not in Card

const DateRangeFilter = ({ onFilter, onClear }) => {
    return (
        <Card className="filter-card-container">
            <div className="filter-row">
                <div className="filter-group">
                    <label htmlFor="startDate">Start Date</label>
                    <input type="date" id="startDate" defaultValue="2024-01-15" className="form-input" />
                </div>
                <div className="filter-group">
                    <label htmlFor="endDate">End Date</label>
                    <input type="date" id="endDate" defaultValue="2024-01-19" className="form-input" />
                </div>
                <div className="filter-actions">
                    <Button variant="primary" onClick={onFilter}>Filter</Button>
                    <Button variant="ghost" onClick={onClear}>Clear</Button>
                </div>
            </div>
        </Card>
    );
};

export default DateRangeFilter;
