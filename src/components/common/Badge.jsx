import React from 'react';
import './Badge.css';

/**
 * Enterprise Badge Component
 * @param {string} variant - 'blue' | 'green' | 'red' | 'yellow' | 'gray'
 * @param {boolean} pill - Rounded pill shape vs standard radius
 */
const Badge = ({ children, variant = 'gray', pill = true, className = '' }) => {
    return (
        <span className={`common-badge badge-${variant} ${pill ? 'badge-pill' : ''} ${className}`}>
            {children}
        </span>
    );
};

export default Badge;
