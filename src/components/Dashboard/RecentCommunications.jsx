import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, RefreshCw } from 'lucide-react';
import Badge from '../common/Badge';
import { getCommunications } from '../../api/information';
import { useAuth } from '../../hooks/useAuth';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const truncate = (text, max = 80) =>
    text && text.length > max ? text.slice(0, max) + '…' : text;

const RecentCommunications = () => {
    const { user } = useAuth();
    const [comms, setComms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState('company');

    const fetchComms = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const data = await getCommunications();
            setComms(data);
        } catch (err) {
            // silently fail
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchComms();
    }, []);

    const companyComms = comms.filter(c => c.scope === 'company').slice(0, 4);
    const deptComms = comms
        .filter(c => c.scope === 'department' &&
            (!user?.department || c.department === user.department))
        .slice(0, 4);

    const displayed = activeTab === 'company' ? companyComms : deptComms;

    return (
        <div className="recent-comms-card task-section-card">
            <div className="comms-tabs">
                <div className="comms-tab-icon-mark">
                    <Megaphone size={14} />
                </div>
                <button
                    className={`tasks-tab${activeTab === 'company' ? ' active' : ''}`}
                    onClick={() => setActiveTab('company')}
                >
                    Company Wide
                </button>
                <button
                    className={`tasks-tab${activeTab === 'dept' ? ' active' : ''}`}
                    onClick={() => setActiveTab('dept')}
                >
                    My Department
                </button>
                <div className="tasks-tab-actions">
                    <Link to="/directory?tab=announcements" className="tasks-view-all">View all</Link>
                    <button
                        className={`card-refresh-btn${refreshing ? ' spinning' : ''}`}
                        onClick={() => fetchComms(true)}
                        disabled={refreshing}
                        title="Refresh communications"
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>
            </div>

            {loading ? (
                <p className="tasks-empty">Loading...</p>
            ) : displayed.length === 0 ? (
                <p className="tasks-empty">No communications yet.</p>
            ) : (
                <div className="recent-comms-list">
                    {displayed.map(comm => (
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
        </div>
    );
};

export default RecentCommunications;
