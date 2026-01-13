import { NavLink } from 'react-router-dom';

const SidebarItem = ({ path, icon: Icon, label, isCollapsed }) => {
    return (
        <li>
            <NavLink
                to={path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                title={isCollapsed ? label : undefined}
            >
                <span className="nav-icon">
                    <Icon size={18} />
                </span>
                {!isCollapsed && <span className="nav-label">{label}</span>}
            </NavLink>
        </li>
    );
};

export default SidebarItem;
