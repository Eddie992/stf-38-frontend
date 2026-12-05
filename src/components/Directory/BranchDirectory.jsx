import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RefreshCw } from 'lucide-react';
import BranchCard from './BranchCard';
import { getBranches, apiError } from '../../api/directory';
import { useToast } from '../../context/ToastContext';

const REGIONS = ['All', 'Northern', 'Central', 'Southern'];

const BranchDirectory = () => {
    const { showToast } = useToast();
    // Search and region live in the URL so Back from a branch page restores them.
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState(params.get('q') || '');
    const region = REGIONS.includes(params.get('region')) ? params.get('region') : 'All';
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);

    const updateParams = useCallback((changes) => {
        setParams(prev => {
            const next = new URLSearchParams(prev);
            Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
            return next;
        }, { replace: true });
    }, [setParams]);

    const load = useCallback(() => {
        const q = query.trim();
        const apiParams = {};
        if (q) apiParams.q = q;
        if (region !== 'All') apiParams.region = region;
        return getBranches(apiParams)
            .then(setBranches)
            .catch(err => showToast(apiError(err, 'Could not load branches'), 'error'))
            .finally(() => setLoading(false));
    }, [query, region, showToast]);

    useEffect(() => {
        const t = setTimeout(() => {
            updateParams({ q: query.trim() || null });
            load();
        }, 200);  // debounce typing
        return () => clearTimeout(t);
    }, [load, query, updateParams]);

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
                <div className="dir-chips" role="group" aria-label="Region">
                    {REGIONS.map(r => (
                        <button key={r} type="button" aria-pressed={region === r}
                            className={`dir-chip${region === r ? ' active' : ''}`}
                            onClick={() => updateParams({ region: r === 'All' ? null : r })}>
                            {r}
                        </button>
                    ))}
                </div>
                <button className="card-refresh-btn" onClick={load} title="Refresh" aria-label="Refresh"><RefreshCw size={14} /></button>
            </div>

            <p className="dir-count">
                {loading ? 'Loading...' : `${branches.length} branch${branches.length === 1 ? '' : 'es'}`}
                {!loading && mine > 0 && mine < branches.length && ` · you manage ${mine}`}
            </p>

            {!loading && branches.length === 0 ? (
                <div className="dir-empty"><p>No branches match "{query}".</p></div>
            ) : (
                <div className="branch-grid">
                    {branches.map(b => <BranchCard key={b.id} branch={b} from={params.toString()} />)}
                </div>
            )}
        </div>
    );
};

export default BranchDirectory;
