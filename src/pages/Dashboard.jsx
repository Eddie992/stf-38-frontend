import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTimeTrack } from '../context/TimeTrackContext';
import { getMyRecords } from '../api/timetrack';
import { getAssignedToMe, getAssignedByMe, getMyTasks } from '../api/tasks';
import { CLOCK_STATES, API_ENDPOINTS, TASK_STATUS } from '../utils/constants';
import axiosInstance from '../api/axios';
import { formatHours, formatTime, getFirstDayOfMonth, getToday, calculateTotalHours } from '../utils/timeUtils';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import StatCard from '../components/Dashboard/StatCard';
import TaskSection from '../components/Dashboard/TaskSection';
import RecentCommunications from '../components/Dashboard/RecentCommunications';
import TaskDetailModal from '../components/Tasks/TaskDetailModal';
import './Dashboard.css';

const STATUS_BADGE = {
    [TASK_STATUS.IN_PROGRESS]: { variant: 'blue', label: 'In Progress' },
    [TASK_STATUS.DONE]: { variant: 'green', label: 'Done' },
    [TASK_STATUS.BLOCKED]: { variant: 'red', label: 'Blocked' },
    [TASK_STATUS.PAUSED]: { variant: 'yellow', label: 'Paused' },
};

const Dashboard = () => {
    const { user, isSupervisor } = useAuth();
    const { clockStatus, loading, handleClockIn, handleStartBreak, handleEndBreak, handleClockOut } = useTimeTrack();
    const [pendingCount, setPendingCount] = useState(0);
    const [supervisorTasks, setSupervisorTasks] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);

    // State for dashboard statistics
    const [stats, setStats] = useState({
        monthlyHours: '0h',
        todayClockIn: '--',
        todayClockOut: '--',
        overtime: '0h'
    });
    const [statsLoading, setStatsLoading] = useState(true);

    // Fetch dashboard stats on mount and when clock status changes
    useEffect(() => {
        fetchDashboardStats();
    }, [clockStatus]);

    // Fetch task preview on mount
    useEffect(() => {
        const fetchTasks = async () => {
            try {
                if (isSupervisor()) {
                    const [assigned, personal] = await Promise.all([
                        getAssignedByMe(),
                        getMyTasks(),
                    ]);
                    setSupervisorTasks(assigned.slice(0, 4));
                    setMyTasks(personal.slice(0, 4));
                } else {
                    const [assigned, personal] = await Promise.all([
                        getAssignedToMe(),
                        getMyTasks(),
                    ]);
                    setSupervisorTasks(assigned.slice(0, 4));
                    setMyTasks(personal.slice(0, 4));
                }
            } catch (err) {
                // Silently fail — tasks are not critical for dashboard
            }
        };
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


    const fetchDashboardStats = async () => {
        setStatsLoading(true);
        try {
            // Get current month's records
            const monthStart = getFirstDayOfMonth();
            const monthData = await getMyRecords({ start_date: monthStart });

            // Calculate monthly total hours
            const totalHours = calculateTotalHours(monthData);

            // Get today's record
            const today = getToday();
            const todayRecord = monthData.find(r => r.date === today);

            setStats({
                monthlyHours: formatHours(totalHours),
                todayClockIn: formatTime(todayRecord?.start_time),
                todayClockOut: formatTime(todayRecord?.end_time),
                overtime: '0h' // Placeholder for future implementation
            });
        } catch (error) {
            console.error('Failed to fetch dashboard stats:', error);
        } finally {
            setStatsLoading(false);
        }
    };

    const todayDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return 'Good morning';
        if (hour >= 12 && hour < 17) return 'Good afternoon';
        return 'Good evening';
    };



    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div className="header-left">
                    <h1>{getGreeting()}, {user?.first_name || 'Guest'}!</h1>
                    <p className="date-text">Today is {todayDate}</p>
                    <p className="status-text">
                        {clockStatus === CLOCK_STATES.CLOCKED_IN && 'You are clocked in'}
                        {clockStatus === CLOCK_STATES.ON_BREAK && 'You are on break'}
                        {clockStatus === CLOCK_STATES.BREAK_ENDED && 'Welcome back!'}
                        {clockStatus === CLOCK_STATES.NOT_CLOCKED_IN && 'Ready to start your day?'}
                        {clockStatus === CLOCK_STATES.CLOCKED_OUT && 'You have clocked out'}
                    </p>
                </div>
                <div className="header-actions">
                    {loading ? (
                        <div style={{ color: '#666', fontStyle: 'italic' }}>Loading...</div>
                    ) : (
                        <>
                            {/* NOT CLOCKED IN: Show Clock In */}
                            {clockStatus === CLOCK_STATES.NOT_CLOCKED_IN && (
                                <Button
                                    variant="black"
                                    disabled={loading}
                                    onClick={handleClockIn}
                                >
                                    Clock In
                                </Button>
                            )}

                            {/* CLOCKED IN: Show Start Break and Clock Out */}
                            {clockStatus === CLOCK_STATES.CLOCKED_IN && (
                                <>
                                    <Button
                                        variant="black"
                                        disabled={loading}
                                        onClick={handleStartBreak}
                                    >
                                        Start Lunch Break
                                    </Button>
                                    <Button
                                        variant="outline-black"
                                        disabled={loading}
                                        onClick={handleClockOut}
                                    >
                                        Clock Out
                                    </Button>
                                </>
                            )}

                            {/* ON BREAK: Show End Break */}
                            {clockStatus === CLOCK_STATES.ON_BREAK && (
                                <Button
                                    variant="black"
                                    disabled={loading}
                                    onClick={handleEndBreak}
                                >
                                    End Break
                                </Button>
                            )}

                            {/* BREAK ENDED: Show Clock Out */}
                            {clockStatus === CLOCK_STATES.BREAK_ENDED && (
                                <Button
                                    variant="black"
                                    disabled={loading}
                                    onClick={handleClockOut}
                                >
                                    Clock Out
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </div>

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



            <div className="summary-grid">
                <StatCard
                    label="Hours Worked This Month"
                    value={statsLoading ? 'Loading...' : stats.monthlyHours}
                />
                <StatCard
                    label="Today's Clock In"
                    value={statsLoading ? 'Loading...' : stats.todayClockIn}
                />
                <StatCard
                    label="Today's Clock Out"
                    value={statsLoading ? 'Loading...' : stats.todayClockOut}
                />
                <StatCard
                    label="Overtime (Coming Soon)"
                    value={statsLoading ? 'Loading...' : stats.overtime}
                />
            </div>


            <div className="tasks-container">
                <TaskSection
                    title={isSupervisor() ? 'Assigned to Team' : 'Tasks from Supervisor'}
                    emptyMessage="No tasks assigned yet."
                >
                    {supervisorTasks.map(task => {
                        const badge = STATUS_BADGE[task.status] || { variant: 'gray', label: task.status };
                        return (
                            <div
                                key={task.id}
                                className="dashboard-task-item"
                                onClick={() => setSelectedTask(task)}
                                role="button"
                            >
                                <span className="dashboard-task-title">{task.title}</span>
                                <div className="dashboard-task-right">
                                    <Badge variant={badge.variant}>{badge.label}</Badge>
                                    <span className="dashboard-task-cta">View</span>
                                </div>
                            </div>
                        );
                    })}
                </TaskSection>

                <TaskSection title="My Tasks" emptyMessage="Your daily todo list is empty.">
                    {myTasks.map(task => {
                        const badge = STATUS_BADGE[task.status] || { variant: 'gray', label: task.status };
                        return (
                            <div
                                key={task.id}
                                className="dashboard-task-item"
                                onClick={() => setSelectedTask(task)}
                                role="button"
                            >
                                <span className="dashboard-task-title">{task.title}</span>
                                <div className="dashboard-task-right">
                                    <Badge variant={badge.variant}>{badge.label}</Badge>
                                    <span className="dashboard-task-cta">View</span>
                                </div>
                            </div>
                        );
                    })}
                </TaskSection>
            </div>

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

            <div className="dashboard-comms-row">
                <RecentCommunications />
            </div>
        </div>
    );
};

export default Dashboard;
