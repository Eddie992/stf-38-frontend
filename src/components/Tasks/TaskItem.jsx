import React, { useState } from 'react';
import { ChevronRight, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import TaskDetailModal from './TaskDetailModal';
import { dueLabel, personName, statusBadge } from './taskFormat';

/**
 * One task as a quiet list row. The whole row is a button that opens the
 * detail modal (status changes happen there). Secondary actions (delete,
 * archive, restore) sit beside the row, never inside the button.
 *
 * @param {'assignee'|'creator'|null} person  which name to show in the meta line
 * @param {React.ReactNode} actions           extra trailing controls (Archive / Restore)
 */
const TaskItem = ({ task, person = 'assignee', onStatusChange, onDelete, actions = null }) => {
    const [showDetail, setShowDetail] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);

    const badge = statusBadge(task.status);
    const due = dueLabel(task.due_date, task.status);
    const name = person === 'assignee'
        ? personName(task.assigned_to_detail)
        : person === 'creator' ? personName(task.created_by_detail) : '';
    const nameText = name && (person === 'assignee' ? name : `From ${name}`);
    const description = (task.description || '').replace(/\s+/g, ' ').trim();

    return (
        <li className="task-li">
            <button type="button" className="q-row task-row" onClick={() => setShowDetail(true)}>
                <span className="q-row-main">
                    <span className="q-row-title">{task.title}</span>
                    {description && <span className="q-row-sub">{description}</span>}
                    {(nameText || due) && (
                        <span className="q-row-meta">
                            {nameText && <span>{nameText}</span>}
                            {nameText && due && <span aria-hidden="true">·</span>}
                            {due && (
                                <time dateTime={task.due_date} className={due.overdue ? 'q-overdue' : undefined}>
                                    {due.text}
                                </time>
                            )}
                        </span>
                    )}
                </span>
                <span className="q-row-end">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <ChevronRight size={16} className="q-chevron" aria-hidden="true" />
                </span>
            </button>

            {(onDelete || actions) && (
                <span className="task-row-actions">
                    {actions}
                    {onDelete && !confirmDelete && (
                        <button
                            type="button"
                            className="q-icon-btn"
                            aria-label={`Delete task ${task.title}`}
                            title="Delete task"
                            onClick={() => setConfirmDelete(true)}
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                    {onDelete && confirmDelete && (
                        <>
                            <button type="button" className="q-link task-link-danger" onClick={() => onDelete(task.id)}>
                                Delete
                            </button>
                            <button type="button" className="q-link" onClick={() => setConfirmDelete(false)}>
                                Cancel
                            </button>
                        </>
                    )}
                </span>
            )}

            {showDetail && (
                <TaskDetailModal
                    task={task}
                    onClose={() => setShowDetail(false)}
                    onStatusChanged={onStatusChange}
                />
            )}
        </li>
    );
};

export default TaskItem;
