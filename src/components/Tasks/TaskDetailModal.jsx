import React, { useState } from 'react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { updateTask } from '../../api/tasks';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS } from '../../utils/constants';
import './TaskModal.css';

const STATUS_BADGE = {
    [TASK_STATUS.IN_PROGRESS]: { variant: 'blue', label: 'In Progress' },
    [TASK_STATUS.DONE]: { variant: 'green', label: 'Done' },
    [TASK_STATUS.BLOCKED]: { variant: 'red', label: 'Blocked' },
    [TASK_STATUS.PAUSED]: { variant: 'yellow', label: 'Paused' },
};

const TaskDetailModal = ({ task, onClose, onStatusChanged }) => {
    const { showToast } = useToast();
    const [status, setStatus] = useState(task.status);
    const [saving, setSaving] = useState(false);

    const badge = STATUS_BADGE[status] || { variant: 'gray', label: status };

    const handleStatusChange = async (newStatus) => {
        if (newStatus === status) return;
        setSaving(true);
        try {
            await updateTask(task.id, { status: newStatus });
            setStatus(newStatus);
            if (onStatusChanged) onStatusChanged(task.id, newStatus);
            showToast('Status updated', 'success');
        } catch (err) {
            showToast('Failed to update status', 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box task-detail-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Task Details</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="task-detail-body">
                    <div className="task-detail-title-row">
                        <h3 className="task-detail-title">{task.title}</h3>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>

                    {task.description && (
                        <div className="task-detail-section">
                            <span className="task-detail-label">Description</span>
                            <p className="task-detail-text">{task.description}</p>
                        </div>
                    )}

                    <div className="task-detail-meta-grid">
                        {task.assigned_to_detail && (
                            <div className="task-detail-section">
                                <span className="task-detail-label">Assigned To</span>
                                <span className="task-detail-value">
                                    {task.assigned_to_detail.first_name} {task.assigned_to_detail.last_name}
                                </span>
                            </div>
                        )}
                        {task.created_by_detail && (
                            <div className="task-detail-section">
                                <span className="task-detail-label">Created By</span>
                                <span className="task-detail-value">
                                    {task.created_by_detail.first_name} {task.created_by_detail.last_name}
                                </span>
                            </div>
                        )}
                        {task.due_date && (
                            <div className="task-detail-section">
                                <span className="task-detail-label">Due Date</span>
                                <span className="task-detail-value">{task.due_date}</span>
                            </div>
                        )}
                        {task.created_date && (
                            <div className="task-detail-section">
                                <span className="task-detail-label">Created</span>
                                <span className="task-detail-value">
                                    {new Date(task.created_date).toLocaleDateString('en-US', {
                                        month: 'short', day: 'numeric', year: 'numeric'
                                    })}
                                </span>
                            </div>
                        )}
                        {task.completed_date && (
                            <div className="task-detail-section">
                                <span className="task-detail-label">Completed</span>
                                <span className="task-detail-value">
                                    {new Date(task.completed_date).toLocaleDateString('en-US', {
                                        month: 'short', day: 'numeric', year: 'numeric'
                                    })}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="task-detail-section">
                        <span className="task-detail-label">Update Status</span>
                        <div className="status-btn-group">
                            {Object.entries(STATUS_BADGE).map(([val, { variant, label }]) => (
                                <button
                                    key={val}
                                    className={`status-btn status-btn-${variant} ${status === val ? 'active' : ''}`}
                                    onClick={() => handleStatusChange(val)}
                                    disabled={saving}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="modal-footer" style={{ padding: '0 24px 20px' }}>
                    <Button variant="ghost" onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
};

export default TaskDetailModal;
