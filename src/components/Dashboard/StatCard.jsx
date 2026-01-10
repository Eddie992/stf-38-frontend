import React from 'react';
import Card from '../common/Card';

const StatCard = ({ label, value, subtext }) => {
    return (
        <Card className="stat-card">
            <span className="stat-label">{label}</span>
            <span className="stat-value">{value}</span>
            {subtext && <span className="stat-subtext">{subtext}</span>}
        </Card>
    );
};

export default StatCard;
