import React, { useState, useEffect, useCallback } from 'react';
import Card from '../common/Card';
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

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Assigned tasks: keep visible even when done (supervisor tracks team progress)
    const handleAssignedTaskStatusChange = (taskId, newStatus) => {
        setAssignedTasks(prev =>
            prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
        );
    };

    // Personal tasks: disappear when marked done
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

    const assignBtnAction = (
        <Button variant="black" size="sm" onClick={() => setShowAssignModal(true)}>
            + Assign Task
        </Button>
    );

    const addMyTaskAction = (
        <Button variant="outline-black" size="sm" onClick={() => setShowAddModal(true)}>
            + Add Task
        </Button>
    );

    return (
        <>
            <div className="tasks-layout">
                <Card title="Assigned Tasks" actions={assignBtnAction} className="task-list-card">
                    {assignedTasks.length === 0 ? (
                        <p className="text-light">No tasks assigned to subordinates yet.</p>
                    ) : (
                        <div className="task-items">
                            {assignedTasks.map(task => (
                                <TaskItem
                                    key={task.id}
                                    task={task}
                                    onStatusChange={handleAssignedTaskStatusChange}
                                />
                            ))}
                        </div>
                    )}
                </Card>

                <Card title="My Tasks" actions={addMyTaskAction} className="task-list-card">
                    {myTasks.length === 0 ? (
                        <p className="text-light">No personal tasks. Add one to track your own work.</p>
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
