import './Tasks.css';

const Tasks = () => {
    return (
        <div className="tasks-page">
            <h1>My Tasks</h1>
            <p className="subtitle">Manage your assigned and personal tasks.</p>
            <div className="tasks-layout">
                <div className="card supervisor-tasks">
                    <h2>Tasks from Your Supervisor</h2>
                    {/* Add task items here */}
                    <div className="task-item blocked">
                        <div className="task-header">
                            <h3>Design new landing page</h3>
                            <span className="badge badge-red">Blocked</span>
                        </div>
                        <p className="due-date">Due: Oct 26, 2024</p>
                        <button className="btn btn-primary">Update Progress</button>
                    </div>
                </div>
                <div className="card personal-tasks">
                    <h2>My Daily To-Do List</h2>
                    <div className="todo-input-group">
                        <input type="text" placeholder="Add a new personal task..." />
                        <button className="btn btn-primary">Add +</button>
                    </div>
                    {/* Add todo items here */}
                </div>
            </div>
        </div>
    );
};
export default Tasks;