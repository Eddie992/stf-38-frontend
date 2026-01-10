import React from 'react';
import TaskList from '../components/Tasks/TaskList';
import './Tasks.css';

const SUPERVISOR_TASKS = [
    { id: 1, title: 'Design new landing page', status: 'blocked', dueDate: 'Oct 26, 2024', actions: true },
    { id: 2, title: 'Review Q3 Reports', status: 'in-progress', dueDate: 'Oct 28, 2024', actions: true },
];

const PERSONAL_TASKS = [
    { id: 101, title: 'Email Sarah about project X', status: 'pending' },
];

const Tasks = () => {
    return (
        <div className="tasks-page">
            <h1>My Tasks</h1>
            <p className="subtitle">Manage your assigned and personal tasks.</p>

            <div className="tasks-layout">
                <TaskList
                    title="Tasks from Your Supervisor"
                    tasks={SUPERVISOR_TASKS}
                    emptyMessage="No tasks assigned."
                />

                <TaskList
                    title="My Daily To-Do List"
                    tasks={PERSONAL_TASKS}
                    allowAdd={true}
                    emptyMessage="Your todo list is empty."
                />
            </div>
        </div>
    );
};

export default Tasks;