import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import CommunicationCard from './CommunicationCard';
import PostCommunicationModal from './PostCommunicationModal';
import CommunicationDetailModal from './CommunicationDetailModal';
import { getCommunications, getAudiences } from '../../api/information';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';

const CommunicationFeed = () => {
    const { showToast } = useToast();
    const [communications, setCommunications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showPostModal, setShowPostModal] = useState(false);
    const [selectedComm, setSelectedComm] = useState(null);
    const [canPost, setCanPost] = useState(false);
    const [filter, setFilter] = useState('all');   // all | company | mine
    const { user } = useAuth();

    useEffect(() => {
        getAudiences()
            .then(a => setCanPost(a.company || a.service_centres.length > 0))
            .catch(() => setCanPost(false));
    }, []);

    const fetchComms = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const data = await getCommunications();
            setCommunications(data);
        } catch {
            showToast('Failed to load announcements', 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [showToast]);

    useEffect(() => {
        fetchComms();
    }, [fetchComms]);

    const shown = communications.filter(c =>
        filter === 'all' ? true
            : filter === 'company' ? c.scope === 'company'
                : c.scope === 'service_centre' && c.service_centre === user?.service_centre);

    const postBtn = (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            {canPost && (
                <Button variant="black" size="sm" onClick={() => setShowPostModal(true)}>
                    + New Post
                </Button>
            )}
            <button
                className={`card-refresh-btn${refreshing ? ' spinning' : ''}`}
                onClick={() => fetchComms(true)}
                disabled={refreshing}
                title="Refresh"
            >
                <RefreshCw size={14} />
            </button>
        </div>
    );

    return (
        <>
            <Card title="Announcements" actions={postBtn} className="comm-feed-card">
                <div className="dir-chips comm-filters" role="group" aria-label="Show">
                    {[
                        ['all', 'All'],
                        ['company', 'Company-wide'],
                        ['mine', user?.service_centre_name || 'My service centre'],
                    ].map(([id, label]) => (
                        <button key={id} type="button" aria-pressed={filter === id}
                            className={`dir-chip${filter === id ? ' active' : ''}`} onClick={() => setFilter(id)}>
                            {label}
                        </button>
                    ))}
                </div>
                {loading ? (
                    <p className="text-light">Loading announcements...</p>
                ) : shown.length === 0 ? (
                    <p className="text-light">
                        {filter === 'mine' && !user?.service_centre
                            ? 'Choose your service centre in Settings to see its announcements.'
                            : 'No announcements yet.'}
                    </p>
                ) : (
                    <div className="comm-list">
                        {shown.map(comm => (
                            <CommunicationCard
                                key={comm.id}
                                comm={comm}
                                onClick={() => setSelectedComm(comm)}
                            />
                        ))}
                    </div>
                )}
            </Card>

            {showPostModal && (
                <PostCommunicationModal
                    onClose={() => setShowPostModal(false)}
                    onSaved={fetchComms}
                />
            )}

            {selectedComm && (
                <CommunicationDetailModal
                    comm={selectedComm}
                    onClose={() => setSelectedComm(null)}
                    onUpdated={fetchComms}
                />
            )}
        </>
    );
};

export default CommunicationFeed;
