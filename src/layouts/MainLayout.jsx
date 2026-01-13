import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import './MainLayout.css';

const MOBILE_BREAKPOINT = 768;

const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > MOBILE_BREAKPOINT);

    const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="layout-container">
            <header className="mobile-header">
                <button className="menu-btn" onClick={toggleSidebar} aria-label="Toggle menu">
                    <Menu size={24} />
                </button>
                <span className="mobile-logo-text">STF-38</span>
            </header>

            {isSidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar} />}

            <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} onToggle={toggleSidebar} />

            <main className={`main-content ${!isSidebarOpen ? 'expanded' : ''}`}>
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;