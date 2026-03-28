import React, { useState, useEffect, useCallback } from 'react';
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
    const [showPostModal, setShowPostModal] = useState(false);
    const [selectedComm, setSelectedComm] = useState(null);

    const fetchComms = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCommunications();
            setCommunications(data);
        } catch (err) {
            showToast('Failed to load communications', 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchComms();
    }, [fetchComms]);

    const postBtn = (
        <Button variant="black" size="sm" onClick={() => setShowPostModal(true)}>
            + New Post
        </Button>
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
