import React from 'react';
import './Button.css';

/**
 * Enterprise Button Component
 * @param {string} variant - 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost'
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {React.ReactNode} icon - Optional icon component (left side)
 * @param {boolean} block - Full width block button
 * @param {boolean} disabled - Disabled state
 */
const Button = ({
    children,
    onClick,
    variant = 'primary',
    size = 'md',
    icon,
    block = false,
    disabled = false,
    type = 'button',
    className = '',
    ...rest            // title, aria-label, data-* etc. reach the <button>
}) => {
    return (
        <button
            type={type}
            className={`common-btn btn-${variant} btn-${size} ${block ? 'btn-block' : ''} ${className}`}
            onClick={onClick}
            disabled={disabled}
            {...rest}
        >
            {icon && <span className="btn-icon">{icon}</span>}
            {children}
        </button>
    );
};

export default Button;
