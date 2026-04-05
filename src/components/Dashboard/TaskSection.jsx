import React from 'react';

const TaskSection = ({ title, children, emptyMessage = "No tasks available." }) => {
    const hasContent = React.Children.count(children) > 0;

    return (
        <div className="task-section-card">
            <div className="task-section-header">
                <h3 className="task-section-title">{title}</h3>
            </div>
            {hasContent ? (
                <div className="task-list">
                    {children}
                </div>
            ) : (
                <p className="task-section-empty">{emptyMessage}</p>
            )}
        </div>
    );
};

export default TaskSection;
