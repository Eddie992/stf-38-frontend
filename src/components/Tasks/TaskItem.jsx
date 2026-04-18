import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import TaskDetailModal from './TaskDetailModal';
import { TASK_STATUS, TASK_STATUS_BADGE } from '../../utils/constants';

const STATUS_BADGE = TASK_STATUS_BADGE;

const TaskItem = ({ task: initialTask, onStatusChange, onDelete }) => {
    const [task, setTask] = useState(initialTask);
    const [showDetail, setShowDetail] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);

    const badge = STATUS_BADGE[task.status] || { variant: 'gray', label: task.status };

    const handleStatusChanged = (taskId, newStatus) => {
        setTask(prev => ({ ...prev, status: newStatus }));
        if (onStatusChange) onStatusChange(taskId, newStatus);
    };

    return (
        <>
            <div
                className={`task-item ${task.status === TASK_STATUS.BLOCKED ? 'blocked' : ''}`}
                onClick={() => !confirmDelete && setShowDetail(true)}
                role="button"
                style={{ cursor: 'pointer' }}
            >
                <div className="task-header">
                    <h3>{task.title}</h3>
                    <div className="task-header-right">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                        {onDelete && !confirmDelete && (
                            <button
                                className="task-item-delete-btn"
                                title="Delete task"
                                onClick={e => { e.stopPropagation(); setConfirmDelete(true); }}
                            >
                                <Trash2 size={13} />
                            </button>
                        )}
                        {onDelete && confirmDelete && (
                            <div className="task-item-delete-confirm" onClick={e => e.stopPropagation()}>
                                <button className="task-confirm-yes" onClick={() => onDelete(task.id)}>Delete</button>
                                <button className="task-confirm-no" onClick={() => setConfirmDelete(false)}>Cancel</button>
                            </div>
                        )}
                    </div>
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
