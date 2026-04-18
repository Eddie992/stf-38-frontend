import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import Button from '../common/Button';
import TaskItem from './TaskItem';
import AddTaskModal from './AddTaskModal';
import { getAssignedToMe, getMyTasks, deleteTask } from '../../api/tasks';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS } from '../../utils/constants';

const EmployeeTasksView = () => {
    const { showToast } = useToast();
    const [supervisorTasks, setSupervisorTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);

    const fetchData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const [assigned, personal] = await Promise.all([
                getAssignedToMe(),
                getMyTasks(),
            ]);
            setSupervisorTasks(assigned);
            setMyTasks(personal);
        } catch {
            showToast('Failed to load tasks', 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleSupervisorTaskStatusChange = (taskId, newStatus) =>
        setSupervisorTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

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

    if (loading) return <p style={{ color: 'var(--on-surface-muted)', padding: '1rem' }}>Loading tasks...</p>;

    return (
        <>
            <div className="tasks-layout">
                <div className="task-column-card">
                    <div className="task-column-header">
                        <h3 className="task-column-title">Tasks from Supervisor</h3>
                        <button
                            className={`card-refresh-btn${refreshing ? ' spinning' : ''}`}
                            onClick={() => fetchData(true)}
                            disabled={refreshing}
                            title="Refresh"
                        >
                            <RefreshCw size={14} />
                        </button>
                    </div>
                    {supervisorTasks.length === 0 ? (
                        <p className="task-empty">No tasks assigned by your supervisor yet.</p>
                    ) : (
                        supervisorTasks.map(task => (
                            <TaskItem key={task.id} task={task} onStatusChange={handleSupervisorTaskStatusChange} />
                        ))
                    )}
                </div>

                <div className="task-column-card">
                    <div className="task-column-header">
                        <h3 className="task-column-title">My Daily To-Do</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                            <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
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
                        <p className="task-empty">Your to-do list is empty. Add a task to get started.</p>
                    ) : (
                        myTasks.map(task => (
                            <TaskItem key={task.id} task={task} onStatusChange={handleMyTaskStatusChange} onDelete={handleDeleteMyTask} />
                        ))
                    )}
                </div>
            </div>

            {showAddModal && (
                <AddTaskModal onClose={() => setShowAddModal(false)} onCreated={fetchData} />
            )}
        </>
    );
};

export default EmployeeTasksView;
