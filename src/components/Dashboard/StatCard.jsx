import React from 'react';

const StatCard = ({ label, value, subtext }) => {
    return (
        <div className="stat-card">
            <p className="stat-label">{label}</p>
            <p className="stat-value">{value}</p>
            {subtext && <p className="stat-subtext">{subtext}</p>}
        </div>
    );
};

export default StatCard;
