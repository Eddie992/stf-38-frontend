import React from 'react';

const UserProfile = ({ name, role, avatarInitials }) => {
    return (
        <div className="user-info">
            <div className="avatar">{avatarInitials}</div>
            <div className="user-details">
                <span className="user-name">{name}</span>
                <span className="user-role">{role}</span>
            </div>
        </div>
    );
};

export default UserProfile;
