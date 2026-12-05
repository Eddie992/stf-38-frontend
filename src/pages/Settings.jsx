import React, { useState } from 'react';
import { User } from 'lucide-react';
import Tabs from '../components/Settings/Tabs';
import Button from '../components/common/Button';
import MyServiceCentreForm from '../components/Directory/MyServiceCentreForm';
import './Directory.css';
import { useAuth } from '../hooks/useAuth';
import axiosInstance from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';
import { useToast } from '../context/ToastContext';
import './Settings.css';

const SETTINGS_TABS = [
    { id: 'profile', label: 'Profile' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'application', label: 'Application' },
];

const Settings = () => {
    const { user, refreshUser } = useAuth();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState('profile');
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await axiosInstance.patch(API_ENDPOINTS.PROFILE, form);
            await refreshUser();
            showToast('Profile updated successfully', 'success');
        } catch (err) {
            const msg = err.response?.data
                ? Object.values(err.response.data).flat().join(' ')
                : 'Failed to save changes.';
            showToast(msg, 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="settings-page">
            <div className="settings-page-header">
                <h1>My Profile</h1>
                <p>Manage your personal identity, roles, and platform visibility.</p>
            </div>

            <Tabs tabs={SETTINGS_TABS} activeTab={activeTab} onChange={setActiveTab} />

            <div className="settings-form-card">
                {activeTab === 'profile' ? (
                    <form onSubmit={handleSubmit}>
                        <h2 className="settings-section-title">
                            <User size={16} />
                            Personal Information
                        </h2>
                        <div className="form-row">
                            <div className="form-group">
                                <label>First Name</label>
                                <input type="text" name="first_name" value={form.first_name} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input type="text" name="last_name" value={form.last_name} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Email Address</label>
                                <input type="email" name="email" value={form.email} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Work Phone</label>
                                <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+1 (555) 000-0000" />
                            </div>
                        </div>

                        <div className="form-actions">
                            <Button variant="ghost" type="button" onClick={() => setForm({
                                first_name: user?.first_name || '',
                                last_name: user?.last_name || '',
                                email: user?.email || '',
                                phone: user?.phone || '',
                            })}>Cancel</Button>
                            <Button variant="primary" type="submit" disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                ) : null}
                {activeTab === 'profile' && <MyServiceCentreForm />}
                {activeTab !== 'profile' && (
                    <div className="settings-coming-soon">
                        Settings for <strong>{activeTab}</strong> coming soon...
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;
