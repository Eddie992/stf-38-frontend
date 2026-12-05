import React, { useCallback, useEffect, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import BranchCard from './BranchCard';
import BranchDetailModal from './BranchDetailModal';
import { getBranches, apiError } from '../../api/directory';
import { useToast } from '../../context/ToastContext';

const REGIONS = ['All', 'Northern', 'Central', 'Southern'];

const BranchDirectory = () => {
    const { showToast } = useToast();
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [region, setRegion] = useState('All');
    const [openId, setOpenId] = useState(null);

    const load = useCallback(() => {
        const params = {};
        if (query.trim()) params.q = query.trim();
        if (region !== 'All') params.region = region;
        return getBranches(params)
            .then(setBranches)
            .catch(err => showToast(apiError(err, 'Could not load branches'), 'error'))
            .finally(() => setLoading(false));
    }, [query, region, showToast]);

    useEffect(() => {
        const t = setTimeout(load, 200);  // debounce typing
        return () => clearTimeout(t);
    }, [load]);

    const mine = branches.filter(b => b.can_edit).length;

    return (
        <div className="branch-directory">
            <div className="dir-toolbar">
                <div className="dir-search">
                    <Search size={16} />
                    <input
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search branch, town, position or extension"
                        aria-label="Search branches"
                    />
                </div>
                <div className="dir-chips" role="tablist" aria-label="Region">
                    {REGIONS.map(r => (
                        <button key={r} type="button" className={`dir-chip${region === r ? ' active' : ''}`}
                            onClick={() => setRegion(r)}>
                            {r}
                        </button>
                    ))}
                </div>
                <button className="card-refresh-btn" onClick={load} title="Refresh"><RefreshCw size={14} /></button>
            </div>

            <p className="dir-count">
                {loading ? 'Loading...' : `${branches.length} branch${branches.length === 1 ? '' : 'es'}`}
                {!loading && mine > 0 && mine < branches.length && ` · you manage ${mine}`}
            </p>

            {!loading && branches.length === 0 ? (
                <div className="dir-empty"><p>No branches match "{query}".</p></div>
            ) : (
                <div className="branch-grid">
                    {branches.map(b => <BranchCard key={b.id} branch={b} onOpen={(br) => setOpenId(br.id)} />)}
                </div>
            )}

            {openId && (
                <BranchDetailModal branchId={openId} onClose={() => setOpenId(null)} onChanged={load} />
            )}
        </div>
    );
};

export default BranchDirectory;
