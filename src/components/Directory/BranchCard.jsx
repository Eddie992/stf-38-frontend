import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Phone, ShieldCheck } from 'lucide-react';

const BranchCard = ({ branch, from = '' }) => {
    const count = branch.extension_count;
    return (
        <Link to={`/directory/branches/${branch.public_id}`} state={{ from }} className="branch-card">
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
        </Link>
    );
};

export default BranchCard;
