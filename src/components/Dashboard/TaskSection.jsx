import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Plus, RefreshCw, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import TaskDetailModal from '../Tasks/TaskDetailModal';
import AddTaskModal from '../Tasks/AddTaskModal';
import { getAssignedToMe, getAssignedByMe, getMyTasks, deleteTask } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import { TASK_STATUS, TASK_STATUS_BADGE } from '../../utils/constants';

const MAX_ROWS = 6;
const CLOSED = [TASK_STATUS.DONE, TASK_STATUS.ARCHIVED];

/** Parse "YYYY-MM-DD" as a local date (new Date('2026-12-12') would be UTC midnight). */
const parseDay = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};

/** "Due today", "Due tomorrow", "Due Dec 12"; overdue only while the task is still open. */
const dueInfo = (task, now = new Date()) => {
    const due = parseDay(task.due_date);
    if (!due) return null;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((due - today) / 86400000);
    const opts = { month: 'short', day: 'numeric' };
    if (due.getFullYear() !== today.getFullYear()) opts.year = 'numeric';
    const date = due.toLocaleDateString('en-US', opts);
    const open = !CLOSED.includes(task.status);
    if (days < 0 && open) return { text: `Overdue · ${date}`, overdue: true };
    if (days === 0) return { text: 'Due today', overdue: false };
    if (days === 1) return { text: 'Due tomorrow', overdue: false };
    return { text: `Due ${date}`, overdue: false };
};

const fullName = (p) => (p ? `${p.first_name || ''} ${p.last_name || ''}`.trim() : '');

/**
 * Dashboard "Tasks" panel: Assigned / My tasks, newest six of each.
 * The whole row opens the task; finished personal tasks can be deleted.
 */
const TaskSection = () => {
    const { isSupervisor } = useAuth();
    const supervisor = isSupervisor();
    const [assignedTasks, setAssignedTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState('assigned');
    const [selectedTask, setSelectedTask] = useState(null);
    const [pendingDeleteId, setPendingDeleteId] = useState(null);
    const [showAddTaskModal, setShowAddTaskModal] = useState(false);

    const fetchTasks = useCallback(async () => {
        setRefreshing(true);
        try {
            const [assigned, personal] = await Promise.all([
                supervisor ? getAssignedByMe() : getAssignedToMe(),
                getMyTasks(),
            ]);
            setAssignedTasks(assigned);
            setMyTasks(personal);
        } catch {
            // Tasks are not critical for the dashboard; keep what we have.
        } finally {
            setRefreshing(false);
            setLoaded(true);
        }
    }, [supervisor]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleDeleteMyTask = async (taskId) => {
        try {
            await deleteTask(taskId);
            setMyTasks(prev => prev.filter(t => t.id !== taskId));
        } catch (err) {
            console.error('Failed to delete task:', err);
        } finally {
            setPendingDeleteId(null);
        }
    };

    const isMyTab = activeTab === 'my';
    const shown = (isMyTab ? myTasks : assignedTasks).slice(0, MAX_ROWS);
    const tabs = [
        ['assigned', 'Assigned', assignedTasks.length],
        ['my', 'My tasks', myTasks.length],
    ];

    const emptyText = isMyTab
        ? 'No personal tasks. Add one with the + button.'
        : supervisor ? 'Nothing assigned to your team yet.' : 'Nothing assigned to you right now.';

    return (
        <section className="q-panel" aria-labelledby="dash-tasks-title">
            <div className="q-panel-header">
                <h2 className="q-panel-title" id="dash-tasks-title">Tasks</h2>
                <div className="q-panel-actions dash-panel-actions">
                    <div className="q-segmented" role="group" aria-label="Which tasks">
                        {tabs.map(([id, label, count]) => (
                            <button
                                key={id}
                                type="button"
                                className="q-segment"
                                aria-pressed={activeTab === id}
                                onClick={() => { setActiveTab(id); setPendingDeleteId(null); }}
                            >
                                {label}
                                <span className="q-count">{count}</span>
                            </button>
                        ))}
                    </div>
                    <Link to="/tasks" className="q-link">View all</Link>
                    {isMyTab && (
                        <button
                            type="button"
                            className="q-icon-btn"
                            aria-label="Add task"
                            title="Add task"
                            onClick={() => setShowAddTaskModal(true)}
                        >
                            <Plus size={15} />
                        </button>
                    )}
                    <button
                        type="button"
                        className={`q-icon-btn${refreshing ? ' spinning' : ''}`}
                        aria-label="Refresh tasks"
                        title="Refresh tasks"
                        onClick={fetchTasks}
                        disabled={refreshing}
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>
            </div>

            {!loaded ? (
                <p className="q-empty">Loading...</p>
            ) : shown.length === 0 ? (
                <p className="q-empty">{emptyText}</p>
            ) : (
                <ul className="q-list" aria-label={isMyTab ? 'My tasks' : 'Assigned tasks'}>
                    {shown.map(task => {
                        const badge = TASK_STATUS_BADGE[task.status] || { variant: 'gray', label: task.status };
                        const isDone = task.status === TASK_STATUS.DONE;
                        const confirmingDelete = pendingDeleteId === task.id;
                        const due = dueInfo(task);
                        const person = isMyTab ? '' : supervisor
                            ? fullName(task.assigned_to_detail) && `To ${fullName(task.assigned_to_detail)}`
                            : fullName(task.created_by_detail) && `From ${fullName(task.created_by_detail)}`;
                        return (
                            <li key={task.id} className={`dash-task-item${isMyTab && isDone ? ' dash-task-done' : ''}`}>
                                <button
                                    type="button"
                                    className="q-row"
                                    onClick={() => !confirmingDelete && setSelectedTask(task)}
                                >
                                    <span className="q-row-main">
                                        <span className="q-row-title">{task.title}</span>
                                        {(due || person) && (
                                            <span className="q-row-meta">
                                                {due && (
                                                    <span className={due.overdue ? 'q-overdue' : undefined}>{due.text}</span>
                                                )}
                                                {due && person && <span aria-hidden="true">·</span>}
                                                {person && <span>{person}</span>}
                                            </span>
                                        )}
                                    </span>
                                    <span className="q-row-end">
                                        <Badge variant={badge.variant}>{badge.label}</Badge>
                                        <ChevronRight size={16} className="q-chevron" aria-hidden="true" />
                                    </span>
                                </button>
                                {isMyTab && isDone && !confirmingDelete && (
                                    <button
                                        type="button"
                                        className="q-icon-btn dash-task-delete"
                                        aria-label={`Delete task ${task.title}`}
                                        title="Delete task"
                                        onClick={() => setPendingDeleteId(task.id)}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                )}
                                {isMyTab && confirmingDelete && (
                                    <span className="dash-task-confirm">
                                        <button
                                            type="button"
                                            className="q-link dash-danger-link"
                                            onClick={() => handleDeleteMyTask(task.id)}
                                        >
                                            Delete
                                        </button>
                                        <button type="button" className="q-link" onClick={() => setPendingDeleteId(null)}>
                                            Cancel
                                        </button>
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            {showAddTaskModal && (
                <AddTaskModal
                    onClose={() => setShowAddTaskModal(false)}
                    onCreated={fetchTasks}
                />
            )}
            {selectedTask && (
                <TaskDetailModal
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onStatusChanged={(taskId, newStatus) => {
                        const update = tasks => tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
                        setAssignedTasks(update);
                        setMyTasks(update);
                        setSelectedTask(prev => prev?.id === taskId ? { ...prev, status: newStatus } : prev);
                    }}
                />
            )}
        </section>
    );
};

export default TaskSection;
