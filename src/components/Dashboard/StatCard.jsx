import React from 'react';

const EMPTY = ['', '--', null, undefined];

/**
 * One key/value line inside a `.q-stats` list.
 * Missing values ("--" from formatTime, null) read as a muted placeholder, not dashes.
 */
const StatCard = ({ label, value, loading = false, placeholder = 'Not yet' }) => {
    const missing = EMPTY.includes(value);
    return (
        <li>
            <span className="q-stat-label">{label}</span>
            {loading ? (
                <span className="q-stat-value muted">…</span>
            ) : (
                <span className={`q-stat-value${missing ? ' muted' : ''}`}>{missing ? placeholder : value}</span>
            )}
        </li>
    );
};

export default StatCard;
