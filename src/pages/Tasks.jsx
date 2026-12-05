import React from 'react';
import { useAuth } from '../hooks/useAuth';
import SupervisorTasksView from '../components/Tasks/SupervisorTasksView';
import EmployeeTasksView from '../components/Tasks/EmployeeTasksView';
import './Tasks.css';

const Tasks = () => {
    const { isSupervisor } = useAuth();
    const supervisor = isSupervisor();

    return (
        <div className="q-page tasks-page">
            <header className="q-page-header">
                <h1>Tasks</h1>
                <p>
                    {supervisor
                        ? 'Assign work to your team and keep track of your own.'
                        : 'Work from your supervisor and your own to-do list.'}
                </p>
            </header>
            {supervisor ? <SupervisorTasksView /> : <EmployeeTasksView />}
        </div>
    );
};

export default Tasks;
