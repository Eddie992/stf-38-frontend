import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { getCommunications } from '../../api/information';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const truncate = (text, max = 90) =>
    text && text.length > max ? text.slice(0, max) + '…' : text;

const RecentCommunications = () => {
    const [comms, setComms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getCommunications()
            .then(data => setComms(data.slice(0, 3)))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const viewAllLink = (
        <Link to="/information" className="view-all-link">View all</Link>
    );

    return (
        <Card title="Recent Communications" actions={viewAllLink} className="recent-comms-card">
            {loading ? (
                <p className="text-light">Loading...</p>
            ) : comms.length === 0 ? (
                <p className="text-light">No communications yet.</p>
            ) : (
                <div className="recent-comms-list">
                    {comms.map(comm => (
                        <div key={comm.id} className="recent-comm-item">
                            <div className="recent-comm-header">
                                <span className="recent-comm-author">{comm.author_name}</span>
                                <div className="recent-comm-right">
                                    <Badge variant={comm.scope === 'company' ? 'green' : 'blue'}>
                                        {comm.scope === 'company' ? 'Company' : comm.department || 'Dept'}
                                    </Badge>
                                    <span className="recent-comm-date">{formatDate(comm.created_at)}</span>
                                </div>
                            </div>
                            {comm.title && <p className="recent-comm-title">{comm.title}</p>}
                            <p className="recent-comm-body">{truncate(comm.body)}</p>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};

export default RecentCommunications;
