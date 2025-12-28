import './Dashboard.css';
const Dashboard = () => {
    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div className="header-left">
                    <h1>Welcome, John!</h1>
                    <p className="date-text">Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
                <div className="header-actions">
                    <button className="btn btn-success">Clock In</button>
                    <button className="btn btn-warning">Start Lunch Break</button>
                    <button className="btn btn-danger">Clock Out</button>
                </div>
            </div>
            <div className="summary-grid">
                <div className="card summary-card">
                    <span className="label">Total Hours Worked</span>
                    <span className="value">4h 30m</span>
                </div>
                <div className="card summary-card">
                    <span className="label">Start Time</span>
                    <span className="value">9:02 AM</span>
                </div>
                <div className="card summary-card">
                    <span className="label">Total Break Time</span>
                    <span className="value">30m</span>
                </div>
            </div>
            <p className="status-indicator">You are clocked in</p>

            <div className="tasks-container">
                <div className="card tasks-list">
                    <h3>Supervisor Pushed Tasks</h3>
                    <p className="text-light">No tasks assigned yet.</p>
                </div>
                <div className="card my-tasks">
                    <h3>My Tasks</h3>
                    <p className="text-light">Your daily todo list is empty.</p>
                </div>
            </div>
        </div>
    );
};
export default Dashboard;