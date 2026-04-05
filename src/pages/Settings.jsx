import React, { useState } from 'react';
import { User } from 'lucide-react';
import Tabs from '../components/Settings/Tabs';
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
            <div className="settings-page-header">
                <h1>My Profile</h1>
                <p>Manage your personal identity, roles, and platform visibility.</p>
            </div>

            <Tabs tabs={SETTINGS_TABS} activeTab={activeTab} onChange={setActiveTab} />

            <div className="settings-form-card">
                {activeTab === 'profile' ? (
                    <form onSubmit={(e) => e.preventDefault()}>
                        <h2 className="settings-section-title">
                            <User size={16} />
                            Personal Information
                        </h2>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Full Name</label>
                                <input type="text" defaultValue="John Doe" />
                            </div>
                            <div className="form-group">
                                <label>Job Title</label>
                                <input type="text" defaultValue="Software Engineer" />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Email Address</label>
                                <input type="email" defaultValue="john.doe@example.com" />
                            </div>
                            <div className="form-group">
                                <label>Work Phone</label>
                                <input type="tel" placeholder="+1 (555) 000-0000" />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Timezone</label>
                                <select defaultValue="EST">
                                    <option value="EST">Eastern Standard Time (EST)</option>
                                    <option value="CST">Central Standard Time (CST)</option>
                                    <option value="PST">Pacific Standard Time (PST)</option>
                                    <option value="UTC">UTC</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Language</label>
                                <select defaultValue="en-US">
                                    <option value="en-US">English (US)</option>
                                    <option value="en-GB">English (UK)</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-actions">
                            <Button variant="ghost" type="button">Cancel</Button>
                            <Button variant="primary" type="submit">Save Changes</Button>
                        </div>
                    </form>
                ) : (
                    <div className="settings-coming-soon">
                        Settings for <strong>{activeTab}</strong> coming soon...
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;
