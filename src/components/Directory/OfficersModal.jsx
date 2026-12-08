import React, { useEffect, useMemo, useState } from 'react';
import Button from '../common/Button';
import { getOfficers, setOfficers, apiError } from '../../api/directory';
import { useToast } from '../../context/ToastContext';
import '../Tasks/TaskModal.css';

/** System admin picks the Branch admin / Service Centre officers for a branch. */
const OfficersModal = ({ branch, onClose, onSaved }) => {
    const { showToast } = useToast();
    const [candidates, setCandidates] = useState([]);
    const [selected, setSelected] = useState(new Set());
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        getOfficers(branch.public_id)
            .then(d => {
                setCandidates(d.candidates);
                setSelected(new Set(d.officers.map(o => o.user_id)));
            })
            .catch(err => setError(apiError(err, 'Could not load users')))
            .finally(() => setLoading(false));
    }, [branch.public_id]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return candidates.filter(c => !q || `${c.name} ${c.email} ${c.position || ''}`.toLowerCase().includes(q));
    }, [candidates, query]);

    const toggle = (id) => setSelected(prev => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
    });

    const save = async () => {
        setSaving(true);
        try {
            await setOfficers(branch.public_id, [...selected]);
            showToast('Branch officers updated', 'success');
            onSaved();
            onClose();
        } catch (err) {
            setError(apiError(err, 'Could not save officers'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay nested" onClick={onClose}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Branch officers · {branch.name}</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
                </div>
                <div className="modal-form">
                    <p className="dir-hint">Officers can add, amend, upload and remove extensions for this branch only.</p>
                    <div className="form-group">
                        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search staff" />
                    </div>
                    <div className="dir-officer-list">
                        {loading ? <p className="dir-hint">Loading...</p> : visible.map(c => (
                            <label key={c.user_id} className="dir-officer-row">
                                <input type="checkbox" checked={selected.has(c.user_id)} onChange={() => toggle(c.user_id)} />
                                <span>
                                    <b>{c.name}</b>
                                    <small>{[c.position, c.email].filter(Boolean).join(' · ')}</small>
                                </span>
                            </label>
                        ))}
                    </div>
                    {error && <p className="dir-form-error">{error}</p>}
                    <div className="modal-footer">
                        <Button variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button variant="black" onClick={save} disabled={saving || loading}>
                            {saving ? 'Saving...' : `Save (${selected.size})`}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OfficersModal;
