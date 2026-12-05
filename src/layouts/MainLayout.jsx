import { useState, useRef, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, HelpCircle, LogOut, User } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../hooks/useAuth';
import { findNavItem } from '../config/navigation';
import ServiceCentrePrompt from '../components/Directory/ServiceCentrePrompt';
import './MainLayout.css';

const MOBILE_BREAKPOINT = 768;

const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > MOBILE_BREAKPOINT);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const { isDark, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const profileRef = useRef(null);
    const mobileProfileRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            const inDesktop = profileRef.current && profileRef.current.contains(e.target);
            const inMobile = mobileProfileRef.current && mobileProfileRef.current.contains(e.target);
            if (!inDesktop && !inMobile) {
                setShowProfileMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
    const closeSidebar = () => setIsSidebarOpen(false);

    const currentPage = findNavItem(location.pathname);
    const pageTitle = currentPage?.label || 'STF38';

    return (
        <div className="layout-container">
            {/* Mobile top bar */}
            <header className="mobile-header">
                <button className="menu-btn" onClick={toggleSidebar} aria-label="Toggle menu">
                    <Menu size={22} />
                </button>
                <span className="mobile-logo-text">STF38</span>
                <div className="mobile-header-right">
                    <button
                        className="top-bar-icon-btn"
                        onClick={toggleTheme}
                        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                        aria-label="Toggle theme"
                    >
                        {isDark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <div className="top-bar-profile" ref={mobileProfileRef}>
                        <div
                            className="top-bar-avatar"
                            onClick={() => setShowProfileMenu(prev => !prev)}
                            title="Profile"
                            role="button"
                            aria-label="Profile menu"
                        >
                            {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        {showProfileMenu && (
                            <div className="profile-dropdown">
                                <div className="profile-dropdown-info">
                                    <span className="profile-dropdown-name">
                                        {user ? `${user.first_name} ${user.last_name}` : 'Guest'}
                                    </span>
                                    <span className="profile-dropdown-role">
                                        {user?.position || 'Employee'}
                                    </span>
                                </div>
                                <div className="profile-dropdown-divider" />
                                <button
                                    className="profile-dropdown-item"
                                    onClick={() => { setShowProfileMenu(false); navigate('/settings'); }}
                                >
                                    <User size={14} />
                                    View Profile
                                </button>
                                <button
                                    className="profile-dropdown-item profile-dropdown-logout"
                                    onClick={handleLogout}
                                >
                                    <LogOut size={14} />
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {isSidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar} />}

            <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} onToggle={toggleSidebar} />

            <div className={`content-wrapper ${!isSidebarOpen ? 'expanded' : ''}`}>
                {/* Desktop top bar */}
                <header className="top-bar desktop-only">
                    <div className="top-bar-left">
                        <span className="top-bar-title">{pageTitle.toUpperCase()}</span>
                    </div>
                    <div className="top-bar-right">
                        <div className="top-bar-search">
                            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input type="text" placeholder="Search..." />
                        </div>
                        <button
                            className="top-bar-icon-btn"
                            onClick={toggleTheme}
                            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            aria-label="Toggle theme"
                        >
                            {isDark ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                        <button className="top-bar-icon-btn" aria-label="Notifications">
                            <Bell size={18} />
                        </button>
                        <button className="top-bar-icon-btn" aria-label="Help">
                            <HelpCircle size={18} />
                        </button>
                        <div className="top-bar-profile" ref={profileRef}>
                            <div
                                className="top-bar-avatar"
                                onClick={() => setShowProfileMenu(prev => !prev)}
                                title="Profile"
                                role="button"
                                aria-label="Profile menu"
                            >
                                {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            {showProfileMenu && (
                                <div className="profile-dropdown">
                                    <div className="profile-dropdown-info">
                                        <span className="profile-dropdown-name">
                                            {user ? `${user.first_name} ${user.last_name}` : 'Guest'}
                                        </span>
                                        <span className="profile-dropdown-role">
                                            {user?.position || 'Employee'}
                                        </span>
                                    </div>
                                    <div className="profile-dropdown-divider" />
                                    <button
                                        className="profile-dropdown-item"
                                        onClick={() => { setShowProfileMenu(false); navigate('/settings'); }}
                                    >
                                        <User size={14} />
                                        View Profile
                                    </button>
                                    <button
                                        className="profile-dropdown-item profile-dropdown-logout"
                                        onClick={handleLogout}
                                    >
                                        <LogOut size={14} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="main-content">
                    <Outlet />
                    <ServiceCentrePrompt />
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
