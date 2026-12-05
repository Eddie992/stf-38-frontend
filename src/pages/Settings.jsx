import React, { useState } from 'react';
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

    const tabLabel = SETTINGS_TABS.find(t => t.id === activeTab)?.label;

    return (
        <div className="q-page settings-page">
            <div className="q-page-header">
                <h1>My profile</h1>
                <p>Your personal details and where you work.</p>
            </div>

            <Tabs tabs={SETTINGS_TABS} activeTab={activeTab} onChange={setActiveTab} label="Profile sections" />

            {activeTab === 'profile' ? (
                <>
                    <section className="q-panel" aria-labelledby="settings-personal-title">
                        <form onSubmit={handleSubmit} className="settings-form">
                            <h2 className="q-panel-title settings-section-title" id="settings-personal-title">
                                Personal information
                            </h2>
                            <div className="settings-grid">
                                <div className="form-group">
                                    <label htmlFor="settings-first-name">First name</label>
                                    <input id="settings-first-name" type="text" name="first_name" autoComplete="given-name"
                                        value={form.first_name} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="settings-last-name">Last name</label>
                                    <input id="settings-last-name" type="text" name="last_name" autoComplete="family-name"
                                        value={form.last_name} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="settings-email">Email address</label>
                                    <input id="settings-email" type="email" name="email" autoComplete="email"
                                        value={form.email} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="settings-phone">Work phone</label>
                                    <input id="settings-phone" type="tel" name="phone" autoComplete="tel"
                                        value={form.phone} onChange={handleChange} placeholder="+1 (555) 000-0000" />
                                </div>
                            </div>

                            <div className="form-actions">
                                <Button variant="ghost" size="sm" type="button" onClick={() => setForm({
                                    first_name: user?.first_name || '',
                                    last_name: user?.last_name || '',
                                    email: user?.email || '',
                                    phone: user?.phone || '',
                                })}>Cancel</Button>
                                <Button variant="black" size="sm" type="submit" disabled={saving}>
                                    {saving ? 'Saving...' : 'Save changes'}
                                </Button>
                            </div>
                        </form>
                    </section>

                    <section className="q-panel">
                        <MyServiceCentreForm />
                    </section>
                </>
            ) : (
                <section className="q-panel">
                    <p className="q-empty">{tabLabel} settings are coming soon.</p>
                </section>
            )}
        </div>
    );
};

export default Settings;
