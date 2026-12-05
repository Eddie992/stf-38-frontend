import React, { useState } from 'react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { updateTask } from '../../api/tasks';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS_BADGE } from '../../utils/constants';
import { fullDate, personName, statusBadge } from './taskFormat';
import './TaskModal.css';

const TaskDetailModal = ({ task, onClose, onStatusChanged }) => {
    const { showToast } = useToast();
    const [status, setStatus] = useState(task.status);
    const [saving, setSaving] = useState(false);

    const badge = statusBadge(status);

    const handleStatusChange = async (newStatus) => {
        if (newStatus === status) return;
        setSaving(true);
        try {
            await updateTask(task.id, { status: newStatus });
            setStatus(newStatus);
            if (onStatusChanged) onStatusChanged(task.id, newStatus);
            showToast('Status updated', 'success');
        } catch {
            showToast('Failed to update status', 'error');
        } finally {
            setSaving(false);
        }
    };

    const details = [
        ['Assigned to', personName(task.assigned_to_detail)],
        ['Created by', personName(task.created_by_detail)],
        ['Due', fullDate(task.due_date)],
        ['Created', fullDate(task.created_date)],
        ['Completed', fullDate(task.completed_date)],
    ].filter(([, value]) => value);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-box task-detail-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="task-detail-heading"
                onClick={e => e.stopPropagation()}
            >
                <div className="modal-header">
                    <h2 id="task-detail-heading">Task Details</h2>
                    <button type="button" className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                <div className="task-detail-body">
                    <div className="task-detail-title-row">
                        <h3 className="task-detail-title">{task.title}</h3>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>

                    {task.description && <p className="task-detail-text">{task.description}</p>}

                    {details.length > 0 && (
                        <ul className="q-stats task-detail-stats">
                            {details.map(([label, value]) => (
                                <li key={label}>
                                    <span className="q-stat-label">{label}</span>
                                    <span className="task-detail-value">{value}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="task-detail-section">
                        <span className="task-detail-label" id="task-status-label">Update status</span>
                        <div className="q-segmented status-btn-group" role="group" aria-labelledby="task-status-label">
                            {Object.entries(TASK_STATUS_BADGE).map(([val, { variant, label }]) => (
                                <button
                                    key={val}
                                    type="button"
                                    className={`q-segment status-btn${status === val ? ' active' : ''}`}
                                    aria-pressed={status === val}
                                    onClick={() => handleStatusChange(val)}
                                    disabled={saving}
                                >
                                    <Badge variant={variant}>{label}</Badge>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="modal-footer task-detail-footer">
                    <Button variant="ghost" onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
};

export default TaskDetailModal;
