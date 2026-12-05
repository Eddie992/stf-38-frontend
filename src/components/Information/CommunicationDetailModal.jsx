import React, { useState } from 'react';
import { audienceLabel } from '../../api/information';
import Button from '../common/Button';
import PostCommunicationModal from './PostCommunicationModal';
import { useAuth } from '../../hooks/useAuth';
import { Globe, Building2, Users, Pin } from 'lucide-react';
import '../../components/Tasks/TaskModal.css';
import './Announcements.css';

const AUDIENCE_ICON = { company: Globe, service_centre: Building2, department: Users };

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
    const AudienceIcon = AUDIENCE_ICON[comm.scope] || Users;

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
        <div className="modal-overlay ann-overlay" onClick={onClose}>
            <div className="modal-box comm-detail-modal" role="dialog" aria-modal="true" aria-labelledby="ann-detail-title"
                onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 id="ann-detail-title">{comm.title || 'Announcement'}</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                <div className="comm-detail-body">
                    <div className="ann-detail-meta">
                        {comm.is_pinned && <><Pin size={12} aria-hidden="true" /> <span>Pinned</span><span aria-hidden="true">·</span></>}
                        <span>{comm.author_name || 'Unknown'}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={comm.created_at}>{formatDate(comm.created_at)}</time>
                        <span aria-hidden="true">·</span>
                        <span className="ann-audience"><AudienceIcon size={12} aria-hidden="true" /> {audienceLabel(comm)}</span>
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
