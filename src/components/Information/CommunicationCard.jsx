import React from 'react';
import { ChevronRight, Globe, Building2, Users, Pin } from 'lucide-react';
import { audienceLabel } from '../../api/information';
import { relativeDate } from '../../utils/relativeDate';

const initials = (name = '') =>
    name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

const AUDIENCE_ICON = { company: Globe, service_centre: Building2, department: Users };

/** One announcement as a quiet, scannable list row. The whole row opens it. */
const CommunicationCard = ({ comm, onClick }) => {
    const AudienceIcon = AUDIENCE_ICON[comm.scope] || Users;
    const preview = (comm.body || '').replace(/\s+/g, ' ').trim();
    const heading = comm.title || preview;

    return (
        <li className="ann-item">
            <button type="button" className="ann-row" onClick={onClick}>
                <span className="ann-avatar" aria-hidden="true">{initials(comm.author_name)}</span>
                <span className="ann-main">
                    <span className="ann-title">
                        {comm.is_pinned && <Pin size={13} className="ann-pin" aria-label="Pinned" />}
                        <span className="ann-title-text">{heading}</span>
                    </span>
                    {comm.title && preview && <span className="ann-preview">{preview}</span>}
                    <span className="ann-meta">
                        <span>{comm.author_name || 'Unknown'}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={comm.created_at}>{relativeDate(comm.created_at)}</time>
                        <span aria-hidden="true">·</span>
                        <span className="ann-audience"><AudienceIcon size={12} aria-hidden="true" /> {audienceLabel(comm)}</span>
                    </span>
                </span>
                <ChevronRight size={16} className="ann-chevron" aria-hidden="true" />
            </button>
        </li>
    );
};

export default CommunicationCard;
