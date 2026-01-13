import React from 'react';
import { Activity, X } from 'lucide-react';
import { NAV_ITEMS } from '../../config/navigation';
import SidebarItem from './SidebarItem';
import UserProfile from './UserProfile';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            {/* 1. Logo Section */}
            <div className="sidebar-header">
                <div className="logo-icon">
                    <Activity size={20} strokeWidth={2.5} />
                </div>
                <h1 className="logo-text">STF-38</h1>

                {/* Mobile Close Button */}
                <button className="close-sidebar-btn" onClick={onClose} aria-label="Close menu">
                    <X size={20} />
                </button>
            </div>

            {/* 2. Navigation Links */}
            <nav className="sidebar-nav">
                <ul>
                    {NAV_ITEMS.map((item) => (
                        <div key={item.path} onClick={onClose}>
                            <SidebarItem {...item} />
                        </div>
                    ))}
                </ul>
            </nav>

            {/* 3. User Profile Section */}
            <div className="sidebar-footer">
                <UserProfile
                    name="John Doe"
                    role="Software Engineer"
                    avatarInitials="JD"
                />
            </div>
        </aside>
    );
};

export default Sidebar;
