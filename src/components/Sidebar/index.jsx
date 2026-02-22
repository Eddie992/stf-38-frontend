import React, { useState, useEffect } from 'react';
import { Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { NAV_ITEMS } from '../../config/navigation';
import SidebarItem from './SidebarItem';
import UserProfile from './UserProfile';
import axiosInstance from '../../api/axios';
import { API_ENDPOINTS } from '../../utils/constants';
import './Sidebar.css';

const MOBILE_BREAKPOINT = 768;

const Sidebar = ({ isOpen, onClose, onToggle }) => {
    const { user, logout } = useAuth();
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        if (user?.role === 'supervisor' || user?.role === 'admin') {
            const fetchPendingCount = async () => {
                try {
                    const response = await axiosInstance.get(API_ENDPOINTS.PENDING_SUBORDINATES);
                    setPendingCount(response.data.length);
                } catch (err) {
                    console.error('Failed to fetch pending count:', err);
                }
            };
            fetchPendingCount();
        }
    }, [user?.role]);

    const handleNavClick = () => {
        if (window.innerWidth <= MOBILE_BREAKPOINT) {
            onClose();
        }
    };

    const getInitials = (firstName, lastName) => {
        const first = firstName?.charAt(0).toUpperCase() || '';
        const last = lastName?.charAt(0).toUpperCase() || '';
        return `${first}${last}` || 'U';
    };

    return (
        <aside className={`sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <div className="sidebar-header">
                <div className="logo-icon">
                    <Activity size={20} strokeWidth={2.5} />
                </div>
                {isOpen && <h1 className="logo-text">STF-38</h1>}
            </div>

            <nav className="sidebar-nav">
                <ul>
                    {NAV_ITEMS.filter(item => !item.roles || item.roles.includes(user?.role)).map((item) => (
                        <div key={item.path} onClick={handleNavClick}>
                            <SidebarItem 
                                {...item} 
                                isCollapsed={!isOpen} 
                                badge={item.path === '/team-management' ? pendingCount : 0}
                            />
                        </div>
                    ))}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <UserProfile
                    name={user ? `${user.first_name} ${user.last_name}` : 'Guest User'}
                    role={user?.position || 'Employee'}
                    avatarInitials={user ? getInitials(user.first_name, user.last_name) : 'GU'}
                    isCollapsed={!isOpen}
                    onLogout={logout}
                />
            </div>

            <div className="sidebar-toggle-container">
                <button
                    className="sidebar-toggle-btn desktop-only"
                    onClick={onToggle}
                    aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
                    title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
                >
                    {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                </button>
            </div>

            <button className="close-sidebar-btn-mobile mobile-only" onClick={onClose} aria-label="Close menu">
                <span>&times;</span>
            </button>
        </aside>
    );
};

export default Sidebar;
