import React, { useState, useEffect, useCallback } from 'react';
import Button from '../common/Button';
import TaskItem from './TaskItem';
import AddTaskModal from './AddTaskModal';
import { RefreshButton, TaskRows, TaskSegments } from './TaskPanelParts';
import { getAssignedToMe, getMyTasks, deleteTask } from '../../api/tasks';
import { useToast } from '../../context/ToastContext';
import { TASK_STATUS } from '../../utils/constants';

const isOngoing = (t) => t.status !== TASK_STATUS.DONE && t.status !== TASK_STATUS.ARCHIVED;

const EmployeeTasksView = () => {
    const { showToast } = useToast();
    const [supervisorTasks, setSupervisorTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [activeTab, setActiveTab] = useState('ongoing');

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
    }, [showToast]);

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

    if (loading) return <p className="q-empty">Loading tasks...</p>;

    const ongoing = supervisorTasks.filter(isOngoing);
    const complete = supervisorTasks.filter(t => !isOngoing(t));
    const visible = activeTab === 'ongoing' ? ongoing : complete;
    const refresh = <RefreshButton refreshing={refreshing} onRefresh={() => fetchData(true)} />;

    return (
        <>
            <div className="tasks-grid">
                <section className="q-panel" aria-labelledby="tasks-from-supervisor-title">
                    <div className="q-panel-header">
                        <h2 className="q-panel-title" id="tasks-from-supervisor-title">
                            From your supervisor <span className="q-count">{supervisorTasks.length}</span>
                        </h2>
                        <div className="q-panel-actions">{refresh}</div>
                    </div>

                    <div className="tasks-toolbar">
                        <TaskSegments
                            label="Supervisor task status"
                            value={activeTab}
                            onChange={setActiveTab}
                            options={[
                                { id: 'ongoing', label: 'Ongoing', count: ongoing.length },
                                { id: 'complete', label: 'Complete', count: complete.length },
                            ]}
                        />
                    </div>

                    <TaskRows
                        tasks={visible}
                        empty={activeTab === 'ongoing'
                            ? 'Nothing assigned to you right now.'
                            : 'No completed tasks yet. Mark a task done from its details.'}
                    >
                        {task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                person="creator"
                                onStatusChange={handleSupervisorTaskStatusChange}
                            />
                        )}
                    </TaskRows>
                </section>

                <section className="q-panel" aria-labelledby="tasks-todo-title">
                    <div className="q-panel-header">
                        <h2 className="q-panel-title" id="tasks-todo-title">
                            My to-do <span className="q-count">{myTasks.length}</span>
                        </h2>
                        <div className="q-panel-actions">
                            <Button variant="black" size="sm" onClick={() => setShowAddModal(true)}>
                                Add task
                            </Button>
                            {refresh}
                        </div>
                    </div>
                    <TaskRows tasks={myTasks} empty="Your to-do list is empty. Add a task to get started.">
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

            {showAddModal && (
                <AddTaskModal onClose={() => setShowAddModal(false)} onCreated={() => fetchData(true)} />
            )}
        </>
    );
};

export default EmployeeTasksView;
