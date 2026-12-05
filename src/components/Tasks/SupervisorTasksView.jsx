import React, { useState, useCallback, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import Button from '../common/Button';
import AssignTaskModal from './AssignTaskModal';
import AddTaskModal from './AddTaskModal';
import TaskItem from './TaskItem';
import { RefreshButton, TaskRows, TaskSegments } from './TaskPanelParts';
import { getAssignedByMe, getMyTasks, archiveTask, updateTask, deleteTask } from '../../api/tasks';
import { getEmployees } from '../../api/information';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS } from '../../utils/constants';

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
    const [showArchived, setShowArchived] = useState(false);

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
    }, [showToast]);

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
    const visibleAssigned = activeTab === 'ongoing' ? ongoingTasks : completeTasks;

    if (loading) return <p className="q-empty">Loading tasks...</p>;

    const refresh = <RefreshButton refreshing={refreshing} onRefresh={() => fetchData(true)} />;

    return (
        <>
            <div className="tasks-grid">
                <section className="q-panel" aria-labelledby="tasks-assigned-title">
                    <div className="q-panel-header">
                        <h2 className="q-panel-title" id="tasks-assigned-title">
                            Assigned tasks <span className="q-count">{ongoingTasks.length + completeTasks.length}</span>
                        </h2>
                        <div className="q-panel-actions">
                            <Button variant="black" size="sm" onClick={() => setShowAssignModal(true)}>
                                Assign task
                            </Button>
                            {refresh}
                        </div>
                    </div>

                    <div className="tasks-toolbar">
                        <TaskSegments
                            label="Assigned task status"
                            value={activeTab}
                            onChange={setActiveTab}
                            options={[
                                { id: 'ongoing', label: 'Ongoing', count: ongoingTasks.length },
                                { id: 'complete', label: 'Complete', count: completeTasks.length },
                            ]}
                        />
                        {activeTab === 'complete' && completeTasks.length > 0 && (
                            <button type="button" className="q-link" onClick={() => handleArchiveAll(completeTasks)}>
                                Archive all
                            </button>
                        )}
                    </div>

                    <TaskRows
                        tasks={visibleAssigned}
                        empty={activeTab === 'ongoing'
                            ? 'No ongoing tasks. Assign one to a team member to get started.'
                            : 'No completed tasks yet. Tasks your team finishes will show here.'}
                    >
                        {task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                onStatusChange={handleAssignedStatusChange}
                                actions={activeTab === 'complete' && (
                                    <button
                                        type="button"
                                        className="q-link"
                                        aria-label={`Archive ${task.title}`}
                                        onClick={() => handleArchive(task.id)}
                                    >
                                        Archive
                                    </button>
                                )}
                            />
                        )}
                    </TaskRows>
                </section>

                <section className="q-panel" aria-labelledby="tasks-mine-title">
                    <div className="q-panel-header">
                        <h2 className="q-panel-title" id="tasks-mine-title">
                            My tasks <span className="q-count">{myTasks.length}</span>
                        </h2>
                        <div className="q-panel-actions">
                            <Button variant="black" size="sm" onClick={() => setShowAddModal(true)}>
                                Add task
                            </Button>
                            {refresh}
                        </div>
                    </div>
                    <TaskRows tasks={myTasks} empty="No personal tasks. Add one to track your own work.">
                        {task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                person={null}
                                onStatusChange={handleMyTaskStatusChange}
                                onDelete={handleDeleteMyTask}
                            />
                        )}
                    </TaskRows>
                </section>
            </div>

            <section className="q-panel tasks-archived">
                <button
                    type="button"
                    className="tasks-archived-toggle"
                    aria-expanded={showArchived}
                    aria-controls="tasks-archived-list"
                    onClick={() => setShowArchived(v => !v)}
                >
                    <span className="q-panel-title">
                        Archived <span className="q-count">{archivedTasks.length}</span>
                    </span>
                    <ChevronDown size={16} className="tasks-archived-chevron" aria-hidden="true" />
                </button>
                {showArchived && (
                    <div id="tasks-archived-list" className="tasks-archived-body">
                        <TaskRows tasks={archivedTasks} empty="Nothing archived. Archive completed tasks to keep lists short.">
                            {task => (
                                <TaskItem
                                    key={task.id}
                                    task={task}
                                    onStatusChange={handleAssignedStatusChange}
                                    actions={(
                                        <button
                                            type="button"
                                            className="q-link"
                                            aria-label={`Restore ${task.title}`}
                                            onClick={() => handleRestore(task.id)}
                                        >
                                            Restore
                                        </button>
                                    )}
                                />
                            )}
                        </TaskRows>
                    </div>
                )}
            </section>

            {showAssignModal && (
                <AssignTaskModal employees={employees} onClose={() => setShowAssignModal(false)} onCreated={() => fetchData(true)} />
            )}
            {showAddModal && (
                <AddTaskModal onClose={() => setShowAddModal(false)} onCreated={() => fetchData(true)} />
            )}
        </>
    );
};

export default SupervisorTasksView;
