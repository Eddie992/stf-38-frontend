import React, { useState } from 'react';
import Badge from '../common/Badge';
import TaskDetailModal from './TaskDetailModal';
import { TASK_STATUS } from '../../utils/constants';

const STATUS_BADGE = {
    [TASK_STATUS.IN_PROGRESS]: { variant: 'blue', label: 'In Progress' },
    [TASK_STATUS.DONE]: { variant: 'green', label: 'Done' },
    [TASK_STATUS.BLOCKED]: { variant: 'red', label: 'Blocked' },
    [TASK_STATUS.PAUSED]: { variant: 'yellow', label: 'Paused' },
};

const TaskItem = ({ task: initialTask, onStatusChange }) => {
    const [task, setTask] = useState(initialTask);
    const [showDetail, setShowDetail] = useState(false);

    const badge = STATUS_BADGE[task.status] || { variant: 'gray', label: task.status };

    const handleStatusChanged = (taskId, newStatus) => {
        setTask(prev => ({ ...prev, status: newStatus }));
        if (onStatusChange) onStatusChange(taskId, newStatus);
    };

    return (
        <>
            <div
                className={`task-item ${task.status === TASK_STATUS.BLOCKED ? 'blocked' : ''}`}
                onClick={() => setShowDetail(true)}
                role="button"
                style={{ cursor: 'pointer' }}
            >
                <div className="task-header">
                    <h3>{task.title}</h3>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>

                {task.assigned_to_detail && (
                    <p className="task-meta">
                        Assigned to: <strong>{task.assigned_to_detail.first_name} {task.assigned_to_detail.last_name}</strong>
                    </p>
                )}

                {task.description && (
                    <p className="task-description">{task.description}</p>
                )}

                {task.due_date && (
                    <p className="due-date">Due: {task.due_date}</p>
                )}

                <p className="task-view-hint">Click to view details & update status</p>
            </div>

            {showDetail && (
                <TaskDetailModal
                    task={task}
                    onClose={() => setShowDetail(false)}
                    onStatusChanged={handleStatusChanged}
                />
            )}
        </>
    );
};

export default TaskItem;
