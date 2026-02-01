import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';

const UserProfile = ({ name, role, avatarInitials, isCollapsed, onLogout }) => {
    const [showLogout, setShowLogout] = useState(false);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await onLogout();
        navigate('/login');
    };

    return (
        <div
            className="user-info-wrapper"
            onMouseEnter={() => setShowLogout(true)}
            onMouseLeave={() => setShowLogout(false)}
        >
            <div className="user-info">
                <div className="avatar" title={isCollapsed ? `${name} - ${role}` : undefined}>
                    {avatarInitials}
                </div>
                {!isCollapsed && (
                    <div className="user-details">
                        <span className="user-name">{name}</span>
                        <span className="user-role">{role}</span>
                    </div>
                )}
            </div>

            {!isCollapsed && showLogout && (
                <button
                    className="logout-btn"
                    onClick={handleLogout}
                    title="Logout"
                >
                    <LogOut size={16} />
                    <span>Logout</span>
                </button>
            )}
        </div>
    );
};

export default UserProfile;
