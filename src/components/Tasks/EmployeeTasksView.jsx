import React, { useState, useEffect, useCallback } from 'react';
import Button from '../common/Button';
import TaskItem from './TaskItem';
import AddTaskModal from './AddTaskModal';
import { getAssignedToMe, getMyTasks } from '../../api/tasks';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS } from '../../utils/constants';

const EmployeeTasksView = () => {
    const { showToast } = useToast();
    const [supervisorTasks, setSupervisorTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [assigned, personal] = await Promise.all([
                getAssignedToMe(),
                getMyTasks(),
            ]);
            setSupervisorTasks(assigned);
            setMyTasks(personal);
        } catch (err) {
            showToast('Failed to load tasks', 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleSupervisorTaskStatusChange = (taskId, newStatus) => {
        setSupervisorTasks(prev =>
            prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
        );
    };

    const handleMyTaskStatusChange = (taskId, newStatus) => {
        if (newStatus === TASK_STATUS.DONE) {
            setMyTasks(prev => prev.filter(t => t.id !== taskId));
        } else {
            setMyTasks(prev =>
                prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
            );
        }
    };

    if (loading) return <p style={{ color: 'var(--on-surface-muted)', padding: '1rem' }}>Loading tasks...</p>;

    return (
        <>
            <div className="tasks-layout">
                <div className="task-column-card">
                    <div className="task-column-header">
                        <h3 className="task-column-title">Tasks from Supervisor</h3>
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
                        <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
                            + Add Task
                        </Button>
                    </div>
                    {myTasks.length === 0 ? (
                        <p className="task-empty">Your to-do list is empty. Add a task to get started.</p>
                    ) : (
                        myTasks.map(task => (
                            <TaskItem key={task.id} task={task} onStatusChange={handleMyTaskStatusChange} />
                        ))
                    )}
                </div>
            </div>

            {showAddModal && (
                <AddTaskModal
                    onClose={() => setShowAddModal(false)}
                    onCreated={fetchData}
                />
            )}
        </>
    );
};

export default EmployeeTasksView;
