import React from 'react';
import Card from '../common/Card';

const TaskSection = ({ title, children, emptyMessage = "No tasks available." }) => {
    const hasContent = React.Children.count(children) > 0;

    return (
        <Card title={title} className="task-section">
            {hasContent ? (
                <div className="task-list">
                    {children}
                </div>
            ) : (
                <p className="text-light">{emptyMessage}</p>
            )}
        </Card>
    );
};

export default TaskSection;
