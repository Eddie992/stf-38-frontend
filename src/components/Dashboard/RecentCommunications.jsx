import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Globe, Building2, Users, Pin, RefreshCw } from 'lucide-react';
import { getCommunications, audienceLabel } from '../../api/information';
import { useAuth } from '../../hooks/useAuth';
import { relativeDate } from '../../utils/relativeDate';

const ANNOUNCEMENTS_URL = '/directory?tab=announcements';
const MAX_ROWS = 4;
const AUDIENCE_ICON = { company: Globe, service_centre: Building2, department: Users };

const initials = (name = '') =>
    name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

/** One announcement row, same anatomy as Directory > Announcements (CommunicationCard). */
const AnnouncementRow = ({ comm }) => {
    const AudienceIcon = AUDIENCE_ICON[comm.scope] || Users;
    const preview = (comm.body || '').replace(/\s+/g, ' ').trim();
    const heading = comm.title || preview;
    return (
        <li>
            <Link to={ANNOUNCEMENTS_URL} className="q-row dash-ann-row">
                <span className="q-avatar" aria-hidden="true">{initials(comm.author_name)}</span>
                <span className="q-row-main">
                    <span className="q-row-title dash-ann-title">
                        {comm.is_pinned && <Pin size={13} className="dash-ann-pin" aria-label="Pinned" />}
                        <span className="dash-ann-title-text">{heading}</span>
                    </span>
                    {comm.title && preview && <span className="q-row-sub">{preview}</span>}
                    <span className="q-row-meta">
                        <span>{comm.author_name || 'Unknown'}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={comm.created_at}>{relativeDate(comm.created_at)}</time>
                        <span aria-hidden="true">·</span>
                        <span className="dash-ann-audience">
                            <AudienceIcon size={12} aria-hidden="true" /> {audienceLabel(comm)}
                        </span>
                    </span>
                </span>
                <ChevronRight size={16} className="q-chevron dash-ann-chevron" aria-hidden="true" />
            </Link>
        </li>
    );
};

/** Dashboard "Announcements" panel: latest company-wide or my-service-centre posts. */
const RecentCommunications = () => {
    const { user } = useAuth();
    const [comms, setComms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState('company');

    const fetchComms = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const data = await getCommunications();
            setComms(data);
        } catch {
            // silently fail: the widget just stays as it was
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchComms();
    }, [fetchComms]);

    const companyComms = comms.filter(c => c.scope === 'company').slice(0, MAX_ROWS);
    const centreComms = comms
        .filter(c => c.scope === 'service_centre' && c.service_centre === user?.service_centre)
        .slice(0, MAX_ROWS);
    const displayed = activeTab === 'company' ? companyComms : centreComms;

    return (
        <section className="q-panel" aria-labelledby="dash-ann-heading">
            <div className="q-panel-header">
                <h2 className="q-panel-title" id="dash-ann-heading">Announcements</h2>
                <div className="q-panel-actions dash-panel-actions">
                    <div className="q-segmented" role="group" aria-label="Which announcements">
                        {[['company', 'Company-wide'], ['centre', 'My service centre']].map(([id, label]) => (
                            <button
                                key={id}
                                type="button"
                                className="q-segment"
                                aria-pressed={activeTab === id}
                                onClick={() => setActiveTab(id)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <Link to={ANNOUNCEMENTS_URL} className="q-link">View all</Link>
                    <button
                        type="button"
                        className={`q-icon-btn${refreshing ? ' spinning' : ''}`}
                        aria-label="Refresh announcements"
                        title="Refresh announcements"
                        onClick={() => fetchComms(true)}
                        disabled={refreshing}
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>
            </div>

            {loading ? (
                <p className="q-empty">Loading...</p>
            ) : displayed.length === 0 ? (
                <p className="q-empty">
                    {activeTab !== 'company' && !user?.service_centre
                        ? 'Choose your service centre in Settings to see its announcements.'
                        : 'No announcements yet.'}
                </p>
            ) : (
                <ul className="q-list" aria-label="Latest announcements">
                    {displayed.map(comm => <AnnouncementRow key={comm.id} comm={comm} />)}
                </ul>
            )}
        </section>
    );
};

export default RecentCommunications;
