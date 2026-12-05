import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, Coffee, RotateCcw, RefreshCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTimeTrack } from '../context/TimeTrackContext';
import { getMyRecords } from '../api/timetrack';
import { CLOCK_STATES, API_ENDPOINTS } from '../utils/constants';
import axiosInstance from '../api/axios';
import { formatHours, formatTime, getFirstDayOfMonth, getToday, calculateTotalHours } from '../utils/timeUtils';
import Button from '../components/common/Button';
import RecentCommunications from '../components/Dashboard/RecentCommunications';
import TaskSection from '../components/Dashboard/TaskSection';
import StatCard from '../components/Dashboard/StatCard';
import './Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const { clockStatus, loading, handleClockIn, handleStartBreak, handleEndBreak, handleClockOut } = useTimeTrack();
    const [pendingCount, setPendingCount] = useState(0);
    const [currentTime, setCurrentTime] = useState(new Date());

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

    const fetchDashboardStats = useCallback(async (isRefresh = false) => {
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
    }, []);

    // Only re-fetch stats on mount or on manual refresh.
    // Clocking in/starting breaks don't change monthly totals.
    useEffect(() => {
        fetchDashboardStats();
    }, [fetchDashboardStats]);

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

    return (
        <div className="dashboard">
            {pendingCount > 0 && (
                <div className="q-notice" role="status">
                    <span className="q-notice-dot" aria-hidden="true" />
                    <span className="q-notice-text">
                        <strong>{pendingCount}</strong> {pendingCount === 1 ? 'employee is' : 'employees are'} waiting for your approval.
                    </span>
                    <Link to="/team-management" className="q-link">Review</Link>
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


                    <TaskSection />

                    <RecentCommunications />
                </div>

                {/* ── RIGHT COLUMN ── */}
                <div className="dashboard-right">
                    <section className="q-panel" aria-labelledby="dash-stats-title">
                        <div className="q-panel-header">
                            <h2 className="q-panel-title" id="dash-stats-title">My stats</h2>
                            <button
                                type="button"
                                className={`q-icon-btn${statsRefreshing ? ' spinning' : ''}`}
                                aria-label="Refresh stats"
                                title="Refresh stats"
                                onClick={() => fetchDashboardStats(true)}
                                disabled={statsRefreshing}
                            >
                                <RefreshCw size={14} />
                            </button>
                        </div>
                        <ul className="q-stats" aria-label="My stats">
                            <StatCard label="Hours this month" value={stats.monthlyHours} loading={statsLoading} />
                            <StatCard label="Clocked in today" value={stats.todayClockIn} loading={statsLoading} />
                            <StatCard label="Clocked out today" value={stats.todayClockOut} loading={statsLoading} />
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
