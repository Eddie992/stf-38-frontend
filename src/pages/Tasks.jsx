import React from 'react';
import { useAuth } from '../hooks/useAuth';
import SupervisorTasksView from '../components/Tasks/SupervisorTasksView';
import EmployeeTasksView from '../components/Tasks/EmployeeTasksView';
import './Tasks.css';

const Tasks = () => {
    const { isSupervisor } = useAuth();

    return (
        <div className="tasks-page">
            <div className="tasks-page-header">
                {isSupervisor() ? (
                    <>
                        <h1>Task Management</h1>
                        <p>Assign tasks to your team and track your own work.</p>
                    </>
                ) : (
                    <>
                        <h1>My Tasks</h1>
                        <p>View tasks assigned by your supervisor and manage your personal to-do list.</p>
                    </>
                )}
            </div>
            {isSupervisor() ? <SupervisorTasksView /> : <EmployeeTasksView />}
        </div>
    );
};

export default Tasks;
