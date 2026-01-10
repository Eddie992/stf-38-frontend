import React, { useState } from 'react';
import Tabs from '../components/Settings/Tabs';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import './Settings.css';

const SETTINGS_TABS = [
    { id: 'profile', label: 'Profile' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'application', label: 'Application' },
];

const Settings = () => {
    const [activeTab, setActiveTab] = useState('profile');

    return (
        <div className="settings-page">
            <h1>Settings</h1>

            <Tabs
                tabs={SETTINGS_TABS}
                activeTab={activeTab}
                onChange={setActiveTab}
            />

            <Card title={activeTab === 'profile' ? "Personal Information" : "Settings Panel"}>
                {activeTab === 'profile' ? (
                    <form onSubmit={(e) => e.preventDefault()}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Name</label>
                                <input type="text" defaultValue="John Doe" />
                            </div>
                            <div className="form-group">
                                <label>Job Title</label>
                                <input type="text" defaultValue="Software Engineer" />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" defaultValue="john.doe@example.com" />
                        </div>

                        <div className="form-actions">
                            <Button variant="ghost">Cancel</Button>
                            <Button variant="primary" type="submit">Save Changes</Button>
                        </div>
                    </form>
                ) : (
                    <div className="p-4 text-center text-gray-500">
                        Settings for {activeTab} coming soon...
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Settings;