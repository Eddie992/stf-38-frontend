import React, { useState } from 'react';
import Badge from '../common/Badge';
import { audienceLabel } from '../../api/information';
import Button from '../common/Button';
import PostCommunicationModal from './PostCommunicationModal';
import { useAuth } from '../../hooks/useAuth';
import '../../components/Tasks/TaskModal.css';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    });
};

const CommunicationDetailModal = ({ comm, onClose, onUpdated }) => {
    const { user } = useAuth();
    const [showEdit, setShowEdit] = useState(false);

    // Server decides (author or system admin); fall back to authorship for old payloads.
    const isOwner = comm.can_edit ?? user?.id === comm.author;
    const isCompany = comm.scope === 'company';

    if (showEdit) {
        return (
            <PostCommunicationModal
                existing={comm}
                onClose={() => setShowEdit(false)}
                onSaved={() => {
                    setShowEdit(false);
                    onUpdated();
                    onClose();
                }}
            />
        );
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box comm-detail-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="comm-detail-header-left">
                        <div className="comm-detail-badges">
                            {comm.is_pinned && <Badge variant="yellow">Pinned</Badge>}
                            <Badge variant={isCompany ? 'green' : 'blue'}>
                                {audienceLabel(comm)}
                            </Badge>
                        </div>
                    </div>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                <div className="comm-detail-body">
                    {comm.title && <h3 className="comm-detail-title">{comm.title}</h3>}

                    <div className="comm-detail-meta">
                        <span className="comm-author">{comm.author_name || 'Unknown'}</span>
                        <span className="comm-dot">·</span>
                        <span className="comm-date">{formatDate(comm.created_at)}</span>
                    </div>

                    <p className="comm-detail-text">{comm.body}</p>
                </div>

                <div className="modal-footer" style={{ padding: '0 24px 20px' }}>
                    {isOwner && (
                        <Button variant="black" onClick={() => setShowEdit(true)}>
                            Edit
                        </Button>
                    )}
                    <Button variant="ghost" onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
};

export default CommunicationDetailModal;
