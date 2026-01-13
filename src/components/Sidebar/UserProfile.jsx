const UserProfile = ({ name, role, avatarInitials, isCollapsed }) => {
    return (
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
    );
};

export default UserProfile;
