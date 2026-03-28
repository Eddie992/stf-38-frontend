import React from 'react';
import CommunicationFeed from '../components/Information/CommunicationFeed';
import EmployeeDirectory from '../components/Information/EmployeeDirectory';
import ExtensionLookup from '../components/Information/ExtensionLookup';
import './Information.css';

const Information = () => {
    return (
        <div className="information-page">
            <h1>Information</h1>
            <p className="subtitle">Company communications, employee directory, and department extensions.</p>

            <div className="information-layout">
                <div className="information-main">
                    <CommunicationFeed />
                </div>
                <div className="information-sidebar">
                    <EmployeeDirectory />
                    <ExtensionLookup />
                </div>
            </div>
        </div>
    );
};

export default Information;
