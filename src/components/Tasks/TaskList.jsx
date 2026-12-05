import React from 'react';
import TaskItem from './TaskItem';
import { TaskRows } from './TaskPanelParts';
import './TaskList.css';

/** A titled quiet panel of task rows. Not used by the Tasks page itself. */
const TaskList = ({ title, tasks, emptyMessage, onStatusChange }) => (
    <section className="q-panel">
        <div className="q-panel-header">
            <h2 className="q-panel-title">
                {title} <span className="q-count">{tasks.length}</span>
            </h2>
        </div>
        <TaskRows tasks={tasks} empty={emptyMessage}>
            {task => <TaskItem key={task.id} task={task} onStatusChange={onStatusChange} />}
        </TaskRows>
    </section>
);

export default TaskList;
