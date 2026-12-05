import React from 'react';
import Badge from '../common/Badge';
import { audienceLabel } from '../../api/information';

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

const truncate = (text, max = 160) =>
    text && text.length > max ? text.slice(0, max) + '…' : text;

const CommunicationCard = ({ comm, onClick }) => {
    const isCompany = comm.scope === 'company';

    return (
        <div
            className={`comm-card ${comm.is_pinned ? 'comm-pinned' : ''} ${onClick ? 'comm-card-clickable' : ''}`}
            onClick={onClick}
            role={onClick ? 'button' : undefined}
        >
            <div className="comm-card-header">
                <div className="comm-meta">
                    <span className="comm-author">{comm.author_name || 'Unknown'}</span>
                    <span className="comm-dot">·</span>
                    <span className="comm-date">{formatDate(comm.created_at)}</span>
                </div>
                <div className="comm-badges">
                    {comm.is_pinned && <Badge variant="yellow">Pinned</Badge>}
                    <Badge variant={isCompany ? 'green' : 'blue'}>
                        {audienceLabel(comm)}
                    </Badge>
                </div>
            </div>
            {comm.title && <h4 className="comm-title">{comm.title}</h4>}
            <p className="comm-body">{truncate(comm.body)}</p>
            {onClick && <p className="comm-view-hint">Click to read more</p>}
        </div>
    );
};

export default CommunicationCard;
