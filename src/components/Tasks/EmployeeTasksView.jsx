import React, { useState, useEffect, useCallback } from 'react';
import Card from '../common/Card';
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

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Called after TaskDetailModal already saved the change — just update local UI state
    const handleSupervisorTaskStatusChange = (taskId, newStatus) => {
        setSupervisorTasks(prev =>
            prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
        );
    };

    // Personal tasks disappear when marked done
    const handleMyTaskStatusChange = (taskId, newStatus) => {
        if (newStatus === TASK_STATUS.DONE) {
            setMyTasks(prev => prev.filter(t => t.id !== taskId));
        } else {
            setMyTasks(prev =>
                prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
            );
        }
    };

    if (loading) return <p className="text-light">Loading tasks...</p>;

    const addTaskAction = (
        <Button variant="black" size="sm" onClick={() => setShowAddModal(true)}>
            + Add Task
        </Button>
    );

    return (
        <>
            <div className="tasks-layout">
                <Card title="Tasks from Your Supervisor" className="task-list-card">
                    {supervisorTasks.length === 0 ? (
                        <p className="text-light">No tasks assigned by your supervisor yet.</p>
                    ) : (
                        <div className="task-items">
                            {supervisorTasks.map(task => (
                                <TaskItem
                                    key={task.id}
                                    task={task}
                                    onStatusChange={handleSupervisorTaskStatusChange}
                                />
                            ))}
                        </div>
                    )}
                </Card>

                <Card title="My Daily To-Do List" actions={addTaskAction} className="task-list-card">
                    {myTasks.length === 0 ? (
                        <p className="text-light">Your to-do list is empty. Add a task to get started.</p>
                    ) : (
                        <div className="task-items">
                            {myTasks.map(task => (
                                <TaskItem
                                    key={task.id}
                                    task={task}
                                    onStatusChange={handleMyTaskStatusChange}
                                />
                            ))}
                        </div>
                    )}
                </Card>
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
