import React from 'react';
import './Card.css';

/**
 * Enterprise Card Component
 * @param {string} title - Optional title for the card header
 * @param {React.ReactNode} actions - Optional actions (buttons) to render in the header
 * @param {React.ReactNode} children - Card content
 * @param {string} className - Additional CSS classes
 */
const Card = ({ title, actions, children, className = '' }) => {
    return (
        <div className={`common-card ${className}`}>
            {(title || actions) && (
                <div className="common-card-header">
                    {title && <h3 className="common-card-title">{title}</h3>}
                    {actions && <div className="common-card-actions">{actions}</div>}
                </div>
            )}
            <div className="common-card-body">{children}</div>
        </div>
    );
};

export default Card;
