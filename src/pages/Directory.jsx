import React from 'react';
import { useSearchParams } from 'react-router-dom';
import BranchDirectory from '../components/Directory/BranchDirectory';
import CommunicationFeed from '../components/Information/CommunicationFeed';
import './Information.css';
import './Directory.css';

const TABS = [
    { id: 'branches', label: 'Branches' },
    { id: 'announcements', label: 'Announcements' },
];

const Directory = () => {
    const [params, setParams] = useSearchParams();
    const tab = TABS.some(t => t.id === params.get('tab')) ? params.get('tab') : 'branches';

    return (
        <div className="information-page directory-page">
            <div className="information-page-header">
                <h1>Directory</h1>
                <p>National Bank of Malawi branches and their ground phone extensions.</p>
            </div>

            <div className="dir-tabs" role="tablist">
                {TABS.map(t => (
                    <button key={t.id} role="tab" aria-selected={tab === t.id}
                        className={`tasks-tab${tab === t.id ? ' active' : ''}`}
                        onClick={() => setParams(t.id === 'branches' ? {} : { tab: t.id }, { replace: true })}>
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'branches' && <BranchDirectory />}
            {tab === 'announcements' && <CommunicationFeed />}
        </div>
    );
};

export default Directory;
