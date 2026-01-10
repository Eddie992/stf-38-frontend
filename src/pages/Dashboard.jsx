import React from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import StatCard from '../components/Dashboard/StatCard';
import TaskSection from '../components/Dashboard/TaskSection';
import './Dashboard.css';

const STATS_DATA = [
    { label: 'Total Hours Worked', value: '4h 30m' },
    { label: 'Start Time', value: '9:02 AM' },
    { label: 'Total Break Time', value: '30m' },
];

const Dashboard = () => {
    const todayDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div className="header-left">
                    <h1>Welcome, John!</h1>
                    <p className="date-text">Today is {todayDate}</p>
                </div>
                <div className="header-actions">
                    <Button variant="success">Clock In</Button>
                    <Button variant="warning">Start Lunch Break</Button>
                    <Button variant="danger">Clock Out</Button>
                </div>
            </div>

            <div className="summary-grid">
                {STATS_DATA.map((stat) => (
                    <StatCard
                        key={stat.label}
                        label={stat.label}
                        value={stat.value}
                    />
                ))}
            </div>

            <p className="status-indicator">You are clocked in</p>

            <div className="tasks-container">
                <TaskSection title="Supervisor Pushed Tasks" emptyMessage="No tasks assigned yet.">
                    {/* Mock Task Items could be mapped here later */}
                </TaskSection>

                <TaskSection title="My Tasks" emptyMessage="Your daily todo list is empty.">
                    {/* Mock Todo Items */}
                </TaskSection>
            </div>
        </div>
    );
};

export default Dashboard;
