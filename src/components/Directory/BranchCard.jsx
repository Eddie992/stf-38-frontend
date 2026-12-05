import React from 'react';
import { Building2, MapPin, Phone, ShieldCheck } from 'lucide-react';

const BranchCard = ({ branch, onOpen }) => {
    const count = branch.extension_count;
    return (
        <button type="button" className="branch-card" onClick={() => onOpen(branch)}>
            <div className="branch-card-top">
                <span className="branch-card-icon"><Building2 size={18} /></span>
                {branch.can_edit && (
                    <span className="branch-card-manage" title="You can edit this branch">
                        <ShieldCheck size={12} /> You manage
                    </span>
                )}
            </div>
            <h3 className="branch-card-name">{branch.name}</h3>
            <div className="branch-card-meta">
                {(branch.town || branch.region) && (
                    <span><MapPin size={12} /> {[branch.town, branch.region].filter(Boolean).join(' · ')}</span>
                )}
                {branch.main_phone && <span><Phone size={12} /> {branch.main_phone}</span>}
            </div>
            <div className={`branch-card-count${count ? '' : ' empty'}`}>
                {count ? `${count} extension${count === 1 ? '' : 's'}` : 'No extensions yet'}
            </div>
        </button>
    );
};

export default BranchCard;
