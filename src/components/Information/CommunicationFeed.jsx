import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import CommunicationCard from './CommunicationCard';
import PostCommunicationModal from './PostCommunicationModal';
import CommunicationDetailModal from './CommunicationDetailModal';
import { getCommunications } from '../../api/information';
import { useToast } from '../../context/ToastContext';

const CommunicationFeed = () => {
    const { showToast } = useToast();
    const [communications, setCommunications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showPostModal, setShowPostModal] = useState(false);
    const [selectedComm, setSelectedComm] = useState(null);

    const fetchComms = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const data = await getCommunications();
            setCommunications(data);
        } catch (err) {
            showToast('Failed to load communications', 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchComms();
    }, [fetchComms]);

    const postBtn = (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Button variant="black" size="sm" onClick={() => setShowPostModal(true)}>
                + New Post
            </Button>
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
            <Card title="Communications" actions={postBtn} className="comm-feed-card">
                {loading ? (
                    <p className="text-light">Loading communications...</p>
                ) : communications.length === 0 ? (
                    <p className="text-light">No communications yet. Be the first to post.</p>
                ) : (
                    <div className="comm-list">
                        {communications.map(comm => (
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
