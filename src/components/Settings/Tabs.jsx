import React from 'react';
import './Tabs.css';

/** Page-level underline tabs (same look as Directory's tabs: the shared `.tasks-tab` style). */
const Tabs = ({ tabs, activeTab, onChange, label = 'Sections' }) => {
    return (
        <div className="settings-tabs" role="tablist" aria-label={label}>
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    className={`tasks-tab${activeTab === tab.id ? ' active' : ''}`}
                    onClick={() => onChange(tab.id)}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
};

export default Tabs;
