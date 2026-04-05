import React, { useState, useEffect } from 'react';
import { BarChart2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { NAV_ITEMS } from '../../config/navigation';
import SidebarItem from './SidebarItem';
import axiosInstance from '../../api/axios';
import { API_ENDPOINTS } from '../../utils/constants';
import './Sidebar.css';

const MOBILE_BREAKPOINT = 768;

const Sidebar = ({ isOpen, onClose, onToggle }) => {
    const { user } = useAuth();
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

    return (
        <aside className={`sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <div className="sidebar-header">
                <div className="logo-icon">
                    <BarChart2 size={16} strokeWidth={2.5} />
                </div>
                {isOpen && (
                    <div className="logo-wordmark">
                        <span className="logo-name">PRODUCTIVITY</span>
                        <span className="logo-sub">Enterprise Hub</span>
                    </div>
                )}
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
