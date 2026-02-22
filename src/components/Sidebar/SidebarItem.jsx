import { NavLink } from 'react-router-dom';

const SidebarItem = ({ path, icon: Icon, label, isCollapsed, badge }) => {
    return (
        <li>
            <NavLink
                to={path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                title={isCollapsed ? label : undefined}
            >
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', position: 'relative' }}>
                    <span className="nav-icon">
                        <Icon size={18} />
                    </span>
                    {!isCollapsed && <span className="nav-label">{label}</span>}
                    {badge > 0 && (
                        <span className={`nav-badge ${isCollapsed ? 'collapsed' : ''}`}>
                            {badge}
                        </span>
                    )}
                </div>
            </NavLink>
        </li>
    );
};

export default SidebarItem;
