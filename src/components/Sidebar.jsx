import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Clock, CheckSquare, Settings, Activity } from 'lucide-react';
import './Sidebar.css';


const Sidebar = () => {
    return (
        <aside className="sidebar">
            {/* 1. Logo Section */}
            <div className="sidebar-header">
                <div className="logo-icon">
                    <Activity size={20} strokeWidth={2.5} />
                </div>
                <h1 className="logo-text">STF-38</h1>
            </div>
            {/* 2. Navigation Links */}
            <nav className="sidebar-nav">
                <ul>
                    <li>
                        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
                            <span className="nav-icon"><LayoutDashboard size={18} /></span>
                            <span className="nav-label">Dashboard</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/history" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
                            <span className="nav-icon"><Clock size={18} /></span>
                            <span className="nav-label">Time Logs</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/tasks" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
                            <span className="nav-icon"><CheckSquare size={18} /></span>
                            <span className="nav-label">My Tasks</span>
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/settings" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
                            <span className="nav-icon"><Settings size={18} /></span>
                            <span className="nav-label">Settings</span>
                        </NavLink>
                    </li>
                </ul>
            </nav>
            {/* 3. User Profile Section */}
            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="avatar">JD</div>
                    <div className="user-details">
                        <span className="user-name">John Doe</span>
                        <span className="user-role">Software Engineer</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;