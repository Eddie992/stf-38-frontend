import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import './TaskList.css'; // Specific styles for task items

const TaskList = ({ title, tasks, emptyMessage, allowAdd = false }) => {
    return (
        <Card title={title} className="task-list-card">
            {allowAdd && (
                <div className="todo-input-group">
                    <input type="text" placeholder="Add a new personal task..." />
                    <Button size="sm">Add +</Button>
                </div>
            )}

            {tasks.length > 0 ? (
                <div className="task-items">
                    {tasks.map((task) => (
                        <div key={task.id} className={`task-item ${task.status === 'blocked' ? 'blocked' : ''}`}>
                            <div className="task-header">
                                <h3>{task.title}</h3>
                                {task.status === 'blocked' && <Badge variant="red">Blocked</Badge>}
                                {task.status === 'in-progress' && <Badge variant="blue">In Progress</Badge>}
                            </div>
                            {task.dueDate && <p className="due-date">Due: {task.dueDate}</p>}
                            {task.actions && (
                                <div className="mt-2">
                                    <Button size="sm" variant="primary">Update Progress</Button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-light">{emptyMessage}</p>
            )}
        </Card>
    );
};

export default TaskList;
