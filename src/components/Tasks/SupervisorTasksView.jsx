import React, { useState, useCallback, useEffect } from 'react';
import { RefreshCw, Users } from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';
import TaskDetailModal from './TaskDetailModal';
import AssignTaskModal from './AssignTaskModal';
import AddTaskModal from './AddTaskModal';
import TaskItem from './TaskItem';
import { getAssignedByMe, getMyTasks, archiveTask, updateTask, deleteTask } from '../../api/tasks';
import { getEmployees } from '../../api/information';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS, TASK_STATUS_BADGE } from '../../utils/constants';

const STATUS_BADGE = TASK_STATUS_BADGE;

/* ── Complete task item with Archive button ── */
const CompleteTaskItem = ({ task, onArchive, onStatusChange }) => {
    const [showDetail, setShowDetail] = useState(false);
    const badge = STATUS_BADGE[task.status] || { variant: 'gray', label: task.status };

    return (
        <>
            <div className="task-item task-item-complete" onClick={() => setShowDetail(true)} role="button">
                <div className="task-header">
                    <h3>{task.title}</h3>
                    <div className="task-header-right">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                        <button
                            className="task-archive-btn"
                            title="Archive task"
                            onClick={e => { e.stopPropagation(); onArchive(task.id); }}
                        >
                            Archive
                        </button>
                    </div>
                </div>
                {task.assigned_to_detail && (
                    <p className="task-meta">
                        Assigned to: <strong>{task.assigned_to_detail.first_name} {task.assigned_to_detail.last_name}</strong>
                    </p>
                )}
                {task.description && <p className="task-description">{task.description}</p>}
                {task.due_date && <p className="due-date">Due: {task.due_date}</p>}
                <p className="task-view-hint">Click to view details & update status</p>
            </div>
            {showDetail && (
                <TaskDetailModal task={task} onClose={() => setShowDetail(false)} onStatusChanged={onStatusChange} />
            )}
        </>
    );
};

/* ── Archived task item with Restore button ── */
const ArchivedTaskItem = ({ task, onRestore }) => {
    const [showDetail, setShowDetail] = useState(false);

    return (
        <>
            <div className="task-item task-item-archived" onClick={() => setShowDetail(true)} role="button">
                <div className="task-header">
                    <h3>{task.title}</h3>
                    <div className="task-header-right">
                        <Badge variant="gray">Archived</Badge>
                        <button
                            className="task-restore-btn"
                            title="Restore task"
                            onClick={e => { e.stopPropagation(); onRestore(task.id); }}
                        >
                            Restore
                        </button>
                    </div>
                </div>
                {task.assigned_to_detail && (
                    <p className="task-meta">
                        Assigned to: <strong>{task.assigned_to_detail.first_name} {task.assigned_to_detail.last_name}</strong>
                    </p>
                )}
                {task.due_date && <p className="due-date">Due: {task.due_date}</p>}
                <p className="task-view-hint">Click to view details</p>
            </div>
            {showDetail && (
                <TaskDetailModal task={task} onClose={() => setShowDetail(false)} onStatusChanged={() => {}} />
            )}
        </>
    );
};

const SupervisorTasksView = () => {
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState('ongoing');
    const [assignedTasks, setAssignedTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);

    const fetchData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const [assigned, personal, empList] = await Promise.all([
                getAssignedByMe(),
                getMyTasks(),
                getEmployees(),
            ]);
            setAssignedTasks(assigned);
            setMyTasks(personal);
            setEmployees(empList);
        } catch {
            showToast('Failed to load tasks', 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleAssignedStatusChange = (taskId, newStatus) =>
        setAssignedTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

    const handleMyTaskStatusChange = (taskId, newStatus) => {
        if (newStatus === TASK_STATUS.DONE) {
            setMyTasks(prev => prev.filter(t => t.id !== taskId));
        } else {
            setMyTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        }
    };

    const handleDeleteMyTask = async (taskId) => {
        try {
            await deleteTask(taskId);
            setMyTasks(prev => prev.filter(t => t.id !== taskId));
        } catch {
            showToast('Failed to delete task', 'error');
        }
    };

    const handleArchive = async (taskId) => {
        try {
            await archiveTask(taskId);
            setAssignedTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TASK_STATUS.ARCHIVED } : t));
            showToast('Task archived', 'success');
        } catch {
            showToast('Failed to archive task', 'error');
        }
    };

    const handleArchiveAll = async (tasks) => {
        try {
            await Promise.all(tasks.map(t => archiveTask(t.id)));
            const ids = new Set(tasks.map(t => t.id));
            setAssignedTasks(prev => prev.map(t => ids.has(t.id) ? { ...t, status: TASK_STATUS.ARCHIVED } : t));
            showToast('All completed tasks archived', 'success');
        } catch {
            showToast('Failed to archive some tasks', 'error');
        }
    };

    const handleRestore = async (taskId) => {
        try {
            await updateTask(taskId, { status: TASK_STATUS.DONE });
            setAssignedTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TASK_STATUS.DONE } : t));
            showToast('Task restored to Complete', 'success');
        } catch {
            showToast('Failed to restore task', 'error');
        }
    };

    const ongoingTasks  = assignedTasks.filter(t => t.status !== TASK_STATUS.DONE && t.status !== TASK_STATUS.ARCHIVED);
    const completeTasks = assignedTasks.filter(t => t.status === TASK_STATUS.DONE);
    const archivedTasks = assignedTasks.filter(t => t.status === TASK_STATUS.ARCHIVED);

    if (loading) return <p style={{ color: 'var(--on-surface-muted)', padding: '1rem' }}>Loading tasks...</p>;

    return (
        <div className="tasks-page-layout">
            <div className="tasks-layout">
                {/* ── Assigned Tasks card with internal tabs ── */}
                <div className="tasks-card tasks-card--column">
                    {/* Card header: title + actions */}
                    <div className="tasks-card-header">
                        <div className="tasks-card-title-row">
                            <Users size={14} className="tasks-card-title-icon" />
                            <span className="tasks-card-title">Assigned Tasks</span>
                        </div>
                        <div className="tasks-card-actions">
                            <Button variant="primary" size="sm" onClick={() => setShowAssignModal(true)}>
                                + Assign Task
                            </Button>
                            <button
                                className={`card-refresh-btn${refreshing ? ' spinning' : ''}`}
                                onClick={() => fetchData(true)}
                                disabled={refreshing}
                                title="Refresh"
                            >
                                <RefreshCw size={14} />
                            </button>
                        </div>
                    </div>
                    {/* Tab bar: Ongoing / Complete only */}
                    <div className="tasks-tabs tasks-tabs--inner">
                        <button
                            className={`tasks-tab${activeTab === 'ongoing' ? ' active' : ''}`}
                            onClick={() => setActiveTab('ongoing')}
                        >
                            Ongoing
                            <span className="tasks-tab-pill">{ongoingTasks.length}</span>
                        </button>
                        <button
                            className={`tasks-tab${activeTab === 'complete' ? ' active' : ''}`}
                            onClick={() => setActiveTab('complete')}
                        >
                            Complete
                            <span className="tasks-tab-pill">{completeTasks.length}</span>
                        </button>
                        {activeTab === 'complete' && completeTasks.length > 0 && (
                            <div className="tasks-tab-actions">
                                <button className="task-archive-all-btn" onClick={() => handleArchiveAll(completeTasks)}>
                                    Archive all
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="tasks-tab-body">
                        {activeTab === 'ongoing' && (
                            ongoingTasks.length === 0
                                ? (
                                    <div className="tasks-empty-state">
                                        <Users size={28} className="tasks-empty-icon" />
                                        <p className="tasks-empty-title">No ongoing tasks</p>
                                        <p className="tasks-empty-sub">Assign a task to a team member to get started.</p>
                                        <button className="tasks-empty-cta" onClick={() => setShowAssignModal(true)}>
                                            + Assign Task
                                        </button>
                                    </div>
                                )
                                : ongoingTasks.map(task => (
                                    <TaskItem key={task.id} task={task} onStatusChange={handleAssignedStatusChange} />
                                ))
                        )}
                        {activeTab === 'complete' && (
                            completeTasks.length === 0
                                ? (
                                    <div className="tasks-empty-state">
                                        <p className="tasks-empty-title">No completed tasks yet</p>
                                        <p className="tasks-empty-sub">Tasks your team marks as done will appear here.</p>
                                    </div>
                                )
                                : completeTasks.map(task => (
                                    <CompleteTaskItem
                                        key={task.id}
                                        task={task}
                                        onArchive={handleArchive}
                                        onStatusChange={handleAssignedStatusChange}
                                    />
                                ))
                        )}
                    </div>
                </div>

                {/* ── My Tasks card ── */}
                <div className="task-column-card">
                    <div className="task-column-header">
                        <h3 className="task-column-title">My Tasks</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                            <Button variant="ghost" size="sm" onClick={() => setShowAddModal(true)}>
                                + Add Task
                            </Button>
                            <button
                                className={`card-refresh-btn${refreshing ? ' spinning' : ''}`}
                                onClick={() => fetchData(true)}
                                disabled={refreshing}
                                title="Refresh"
                            >
                                <RefreshCw size={14} />
                            </button>
                        </div>
                    </div>
                    {myTasks.length === 0 ? (
                        <p className="task-empty">No personal tasks. Add one to track your own work.</p>
                    ) : (
                        myTasks.map(task => (
                            <TaskItem key={task.id} task={task} onStatusChange={handleMyTaskStatusChange} onDelete={handleDeleteMyTask} />
                        ))
                    )}
                </div>
            </div>

            {/* ── Archived Tasks — lower elevation ── */}
            <div className="tasks-archived-section">
                <div className="tasks-archived-header">
                    <span className="tasks-archived-title">Archived Tasks</span>
                    <span className="task-archive-badge">
                        {archivedTasks.length} task{archivedTasks.length !== 1 ? 's' : ''}
                    </span>
                </div>
                {archivedTasks.length === 0 ? (
                    <p className="task-empty">No archived tasks. Archive completed tasks to keep things tidy.</p>
                ) : (
                    <div className="task-archived-grid">
                        {archivedTasks.map(task => (
                            <ArchivedTaskItem key={task.id} task={task} onRestore={handleRestore} />
                        ))}
                    </div>
                )}
            </div>

            {showAssignModal && (
                <AssignTaskModal employees={employees} onClose={() => setShowAssignModal(false)} onCreated={fetchData} />
            )}
            {showAddModal && (
                <AddTaskModal onClose={() => setShowAddModal(false)} onCreated={fetchData} />
            )}
        </div>
    );
};

export default SupervisorTasksView;
