import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, LogIn, LogOut, Coffee, RotateCcw, Trash2, CheckSquare, RefreshCw, Plus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTimeTrack } from '../context/TimeTrackContext';
import { getMyRecords } from '../api/timetrack';
import { getAssignedToMe, getAssignedByMe, getMyTasks, deleteTask } from '../api/tasks';
import { CLOCK_STATES, API_ENDPOINTS, TASK_STATUS, TASK_STATUS_BADGE } from '../utils/constants';
import axiosInstance from '../api/axios';
import { formatHours, formatTime, getFirstDayOfMonth, getToday, calculateTotalHours } from '../utils/timeUtils';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import RecentCommunications from '../components/Dashboard/RecentCommunications';
import TaskDetailModal from '../components/Tasks/TaskDetailModal';
import AddTaskModal from '../components/Tasks/AddTaskModal';
import './Dashboard.css';

const STATUS_BADGE = TASK_STATUS_BADGE;

const Dashboard = () => {
    const { user, isSupervisor } = useAuth();
    const { clockStatus, loading, handleClockIn, handleStartBreak, handleEndBreak, handleClockOut } = useTimeTrack();
    const [pendingCount, setPendingCount] = useState(0);
    const [supervisorTasks, setSupervisorTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [activeTaskTab, setActiveTaskTab] = useState('assigned');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [pendingDeleteId, setPendingDeleteId] = useState(null);
    const [tasksRefreshing, setTasksRefreshing] = useState(false);
    const [showAddTaskModal, setShowAddTaskModal] = useState(false);

    const [stats, setStats] = useState({
        monthlyHours: '0h',
        todayClockIn: '--',
        todayClockOut: '--',
        overtime: '0h'
    });
    const [statsLoading, setStatsLoading] = useState(true);
    const [statsRefreshing, setStatsRefreshing] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Only re-fetch stats when clock-out happens (end of day) or on mount.
    // Clocking in/starting breaks don't change monthly totals.
    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchTasks = async () => {
        setTasksRefreshing(true);
        try {
            if (isSupervisor()) {
                const [assigned, personal] = await Promise.all([
                    getAssignedByMe(),
                    getMyTasks(),
                ]);
                setSupervisorTasks(assigned.slice(0, 6));
                setMyTasks(personal.slice(0, 6));
            } else {
                const [assigned, personal] = await Promise.all([
                    getAssignedToMe(),
                    getMyTasks(),
                ]);
                setSupervisorTasks(assigned.slice(0, 6));
                setMyTasks(personal.slice(0, 6));
            }
        } catch (err) {
            // Silently fail — tasks are not critical for dashboard
        } finally {
            setTasksRefreshing(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    useEffect(() => {
        if (user?.role === 'supervisor' || user?.role === 'admin') {
            const fetchPending = async () => {
                try {
                    const response = await axiosInstance.get(API_ENDPOINTS.PENDING_SUBORDINATES);
                    setPendingCount(response.data.length);
                } catch (err) {
                    console.error('Failed to fetch pending count:', err);
                }
            };
            fetchPending();
        }
    }, [user?.role]);

    const fetchDashboardStats = async (isRefresh = false) => {
        if (isRefresh) setStatsRefreshing(true);
        else setStatsLoading(true);
        try {
            const monthStart = getFirstDayOfMonth();
            const monthData = await getMyRecords({ start_date: monthStart });
            const totalHours = calculateTotalHours(monthData);
            const today = getToday();
            const todayRecord = monthData.find(r => r.date === today);
            setStats({
                monthlyHours: formatHours(totalHours),
                todayClockIn: formatTime(todayRecord?.start_time),
                todayClockOut: formatTime(todayRecord?.end_time),
                overtime: '0h'
            });
        } catch (error) {
            console.error('Failed to fetch dashboard stats:', error);
        } finally {
            setStatsLoading(false);
            setStatsRefreshing(false);
        }
    };

    const todayDate = currentTime.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });

    const timeString = currentTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    const getGreeting = () => {
        const hour = currentTime.getHours();
        if (hour >= 5 && hour < 12) return 'Good morning';
        if (hour >= 12 && hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const getStatusText = () => {
        if (clockStatus === CLOCK_STATES.CLOCKED_IN) return 'You are clocked in';
        if (clockStatus === CLOCK_STATES.ON_BREAK) return 'You are on break';
        if (clockStatus === CLOCK_STATES.BREAK_ENDED) return 'Welcome back!';
        if (clockStatus === CLOCK_STATES.CLOCKED_OUT) return 'You have clocked out';
        return 'Ready to start your day?';
    };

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

    const activeTasks = activeTaskTab === 'assigned' ? supervisorTasks : myTasks;
    const tabLabel = activeTaskTab === 'assigned'
        ? (isSupervisor() ? 'Assigned to Team' : 'From Supervisor')
        : 'My Tasks';

    return (
        <div className="dashboard">
            {pendingCount > 0 && (
                <div className="approval-alert">
                    <div className="alert-content">
                        <UserPlus size={20} className="alert-icon" />
                        <span>You have <strong>{pendingCount}</strong> employee(s) waiting for your approval.</span>
                    </div>
                    <Link to="/team-management">
                        <Button variant="black" size="sm">Review & Approve</Button>
                    </Link>
                </div>
            )}

            <div className="dashboard-grid">
                {/* ── LEFT COLUMN ── */}
                <div className="dashboard-left">
                    {/* Greeting Hero Card */}
                    <div className="greeting-card">
                        <div className="greeting-left">
                            <div className="greeting-text-block">
                                <h1 className="greeting-heading">{getGreeting()}, {user?.first_name || 'Guest'}.</h1>
                                <p className="status-text">{getStatusText()}</p>
                            </div>
                            <div className="greeting-actions">
                                {loading ? (
                                    <span className="greeting-loading">Loading...</span>
                                ) : (
                                    <>
                                        {clockStatus === CLOCK_STATES.NOT_CLOCKED_IN && (
                                            <Button variant="primary" disabled={loading} onClick={handleClockIn} icon={<LogIn size={14} />}>
                                                Clock In
                                            </Button>
                                        )}
                                        {clockStatus === CLOCK_STATES.CLOCKED_IN && (
                                            <>
                                                <Button variant="primary" disabled={loading} onClick={handleClockOut} icon={<LogOut size={14} />}>
                                                    Clock Out
                                                </Button>
                                                <Button variant="outline-black" disabled={loading} onClick={handleStartBreak} icon={<Coffee size={14} />}>
                                                    Lunch Break
                                                </Button>
                                            </>
                                        )}
                                        {clockStatus === CLOCK_STATES.ON_BREAK && (
                                            <Button variant="primary" disabled={loading} onClick={handleEndBreak} icon={<RotateCcw size={14} />}>
                                                End Break
                                            </Button>
                                        )}
                                        {clockStatus === CLOCK_STATES.BREAK_ENDED && (
                                            <Button variant="primary" disabled={loading} onClick={handleClockOut} icon={<LogOut size={14} />}>
                                                Clock Out
                                            </Button>
                                        )}
                                        {clockStatus === CLOCK_STATES.CLOCKED_OUT && (
                                            <span className="greeting-clocked-out">Day complete</span>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="greeting-right">
                            <p className="greeting-time">{timeString}</p>
                            <p className="greeting-date">{todayDate}</p>
                        </div>
                    </div>

                    {/* Tasks Card with Tabs */}
                    <div className="tasks-card">
                        <div className="tasks-tabs">
                            <div className="tasks-tab-icon-mark">
                                <CheckSquare size={14} />
                            </div>
                            <button
                                className={`tasks-tab${activeTaskTab === 'assigned' ? ' active' : ''}`}
                                onClick={() => setActiveTaskTab('assigned')}
                            >
                                Assigned Tasks
                            </button>
                            <button
                                className={`tasks-tab${activeTaskTab === 'my' ? ' active' : ''}`}
                                onClick={() => setActiveTaskTab('my')}
                            >
                                My Tasks
                            </button>
                            <div className="tasks-tab-actions">
                                {activeTaskTab === 'my' && (
                                    <button
                                        className="tasks-add-btn"
                                        onClick={() => setShowAddTaskModal(true)}
                                        title="Add new task"
                                    >
                                        <Plus size={14} />
                                    </button>
                                )}
                                <Link to="/tasks" className="tasks-view-all">View All</Link>
                                <button
                                    className={`card-refresh-btn${tasksRefreshing ? ' spinning' : ''}`}
                                    onClick={fetchTasks}
                                    disabled={tasksRefreshing}
                                    title="Refresh tasks"
                                >
                                    <RefreshCw size={14} />
                                </button>
                            </div>
                        </div>
                        <div className="tasks-tab-content">
                            {activeTasks.length === 0 ? (
                                <p className="tasks-empty">No tasks available.</p>
                            ) : (
                                activeTasks.map(task => {
                                    const badge = STATUS_BADGE[task.status] || { variant: 'gray', label: task.status };
                                    const isMyTab = activeTaskTab === 'my';
                                    const isDone = task.status === TASK_STATUS.DONE;
                                    const confirmingDelete = pendingDeleteId === task.id;
                                    return (
                                        <div
                                            key={task.id}
                                            className={`dashboard-task-item${isDone && isMyTab ? ' task-done' : ''}`}
                                            onClick={() => !confirmingDelete && setSelectedTask(task)}
                                            role="button"
                                        >
                                            <span className="dashboard-task-title">{task.title}</span>
                                            <div className="dashboard-task-right">
                                                <Badge variant={badge.variant}>{badge.label}</Badge>
                                                {isMyTab && isDone && !confirmingDelete && (
                                                    <button
                                                        className="task-delete-btn"
                                                        title="Delete task"
                                                        onClick={e => { e.stopPropagation(); setPendingDeleteId(task.id); }}
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                )}
                                                {isMyTab && confirmingDelete && (
                                                    <div className="task-delete-confirm" onClick={e => e.stopPropagation()}>
                                                        <button className="task-confirm-yes" onClick={() => handleDeleteMyTask(task.id)}>Delete</button>
                                                        <button className="task-confirm-no" onClick={() => setPendingDeleteId(null)}>Cancel</button>
                                                    </div>
                                                )}
                                                {!confirmingDelete && <span className="dashboard-task-cta">View</span>}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Communications — below tasks */}
                    <RecentCommunications />
                </div>

                {/* ── RIGHT COLUMN ── */}
                <div className="dashboard-right">
                    <div className="stat-cards-header">
                        <span className="stat-cards-label">My Stats</span>
                        <button
                            className={`card-refresh-btn${statsRefreshing ? ' spinning' : ''}`}
                            onClick={() => fetchDashboardStats(true)}
                            disabled={statsRefreshing}
                            title="Refresh stats"
                        >
                            <RefreshCw size={14} />
                        </button>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Total Hours Worked</p>
                        <p className="stat-value">{statsLoading ? '...' : stats.monthlyHours}</p>
                        <p className="stat-subtext">This month</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Start Time</p>
                        <p className="stat-value">{statsLoading ? '...' : stats.todayClockIn}</p>
                        <p className="stat-subtext">Today</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Clock Out</p>
                        <p className="stat-value">{statsLoading ? '...' : stats.todayClockOut}</p>
                        <p className="stat-subtext">Today</p>
                    </div>
                </div>
            </div>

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
                        setSupervisorTasks(update);
                        setMyTasks(update);
                        setSelectedTask(prev => prev?.id === taskId ? { ...prev, status: newStatus } : prev);
                    }}
                />
            )}
        </div>
    );
};

export default Dashboard;
