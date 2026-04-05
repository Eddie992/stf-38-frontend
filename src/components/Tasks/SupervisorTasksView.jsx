import React, { useState, useEffect, useCallback } from 'react';
import Button from '../common/Button';
import TaskItem from './TaskItem';
import AssignTaskModal from './AssignTaskModal';
import AddTaskModal from './AddTaskModal';
import { getAssignedByMe, getMyTasks } from '../../api/tasks';
import { getEmployees } from '../../api/information';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS } from '../../utils/constants';

const SupervisorTasksView = () => {
    const { showToast } = useToast();
    const [assignedTasks, setAssignedTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [assigned, personal, empList] = await Promise.all([
                getAssignedByMe(),
                getMyTasks(),
                getEmployees(),
            ]);
            setAssignedTasks(assigned);
            setMyTasks(personal);
            setEmployees(empList);
        } catch (err) {
            showToast('Failed to load tasks', 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleAssignedTaskStatusChange = (taskId, newStatus) => {
        setAssignedTasks(prev =>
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
                        <h3 className="task-column-title">Assigned Tasks</h3>
                        <Button variant="primary" size="sm" onClick={() => setShowAssignModal(true)}>
                            + Assign Task
                        </Button>
                    </div>
                    {assignedTasks.length === 0 ? (
                        <p className="task-empty">No tasks assigned to subordinates yet.</p>
                    ) : (
                        assignedTasks.map(task => (
                            <TaskItem key={task.id} task={task} onStatusChange={handleAssignedTaskStatusChange} />
                        ))
                    )}
                </div>

                <div className="task-column-card">
                    <div className="task-column-header">
                        <h3 className="task-column-title">My Tasks</h3>
                        <Button variant="ghost" size="sm" onClick={() => setShowAddModal(true)}>
                            + Add Task
                        </Button>
                    </div>
                    {myTasks.length === 0 ? (
                        <p className="task-empty">No personal tasks. Add one to track your own work.</p>
                    ) : (
                        myTasks.map(task => (
                            <TaskItem key={task.id} task={task} onStatusChange={handleMyTaskStatusChange} />
                        ))
                    )}
                </div>
            </div>

            {showAssignModal && (
                <AssignTaskModal
                    employees={employees}
                    onClose={() => setShowAssignModal(false)}
                    onCreated={fetchData}
                />
            )}
            {showAddModal && (
                <AddTaskModal
                    onClose={() => setShowAddModal(false)}
                    onCreated={fetchData}
                />
            )}
        </>
    );
};

export default SupervisorTasksView;
