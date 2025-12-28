import './History.css';

const History = () => {
    return (
        <div className="history-page">
            <div className="history-header">
                <h1>Time Log History</h1>
                <button className="btn btn-primary">Export Data</button>
            </div>
            <div className="card filter-card">
                <div className="filter-group">
                    <label>Start Date</label>
                    <input type="date" value="2024-01-15" />
                </div>
                <div className="filter-group">
                    <label>End Date</label>
                    <input type="date" value="2024-01-19" />
                </div>
                <button className="btn btn-primary">Filter</button>
                <button className="btn btn-ghost">Clear</button>
            </div>
            <div className="card table-card">
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Day</th>
                            <th>Clock-in Time</th>
                            <th>Clock-out Time</th>
                            <th>Total Hours Worked</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Monday, Jan 15</td>
                            <td>09:00 AM</td>
                            <td>05:30 PM</td>
                            <td>8h 30m</td>
                        </tr>
                        {/* Add more rows based on your screenshot */}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan="3">Total for selected range</td>
                            <td><strong>42h 00m</strong></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};
export default History;