import React from 'react';
import { NavLink } from 'react-router-dom';

const SidebarItem = ({ path, icon: Icon, label }) => {
    return (
        <li>
            <NavLink
                to={path}
                className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
            >
                <span className="nav-icon">
                    <Icon size={18} />
                </span>
                <span className="nav-label">{label}</span>
            </NavLink>
        </li>
    );
};

export default SidebarItem;
