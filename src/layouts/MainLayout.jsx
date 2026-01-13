import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar/index';
import './MainLayout.css';

const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="layout-container">
            {/* Mobile Header / Hamburger */}
            <header className="mobile-header">
                <button className="menu-btn" onClick={toggleSidebar} aria-label="Toggle menu">
                    <Menu size={24} />
                </button>
                <span className="mobile-logo-text">STF-38</span>
            </header>

            {/* Backdrop Overlay */}
            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={closeSidebar} />
            )}

            <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;