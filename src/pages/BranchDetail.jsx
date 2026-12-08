import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
    ArrowLeft, Phone, MapPin, Search, Plus, Upload, Download, Pencil, Trash2, Users, ShieldCheck, Building2,
    ChevronUp, ChevronDown,
} from 'lucide-react';
import Button from '../components/common/Button';
import ConfirmModal from '../components/common/ConfirmModal';
import ExtensionFormModal from '../components/Directory/ExtensionFormModal';
import ImportExtensionsModal from '../components/Directory/ImportExtensionsModal';
import OfficersModal from '../components/Directory/OfficersModal';
import { getBranch, deleteExtension, exportBranch, reorderExtensions, apiError, LEVELS } from '../api/directory';
import { useToast } from '../context/ToastContext';
import './Information.css';
import './Directory.css';

// Returns to the list with the same search/region the user came from.
const BackLink = () => {
    const from = useLocation().state?.from;
    return (
        <Link to={from ? `/directory?${from}` : '/directory'} className="branch-back">
            <ArrowLeft size={14} /> All branches
        </Link>
    );
};

/** Full page for one branch: /directory/branches/:publicId (a UUID, never the integer id) */
const BranchDetail = () => {
    const { publicId } = useParams();
    const { showToast } = useToast();
    const [branch, setBranch] = useState(null);
    const [status, setStatus] = useState('loading');   // loading | ready | notfound | error
    const [query, setQuery] = useState('');
    const [form, setForm] = useState(null);             // null | {} (add) | extension (amend)
    const [showImport, setShowImport] = useState(false);
    const [showOfficers, setShowOfficers] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const load = useCallback(() => {
        return getBranch(publicId)
            .then(b => { setBranch(b); setStatus('ready'); })
            .catch(err => {
                if (err?.response?.status === 404) setStatus('notfound');
                else { setStatus('error'); showToast(apiError(err, 'Could not load branch'), 'error'); }
            });
    }, [publicId, showToast]);

    useEffect(() => { setStatus('loading'); load(); }, [load]);

    useEffect(() => {
        if (branch) document.title = `${branch.name} · Directory`;
        return () => { document.title = 'stf38-frontend'; };
    }, [branch]);

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = branch?.extensions || [];
        return q ? list.filter(e => `${e.position} ${e.extension} ${e.notes}`.toLowerCase().includes(q)) : list;
    }, [branch, query]);

    // Manager first, then Leadership, then Staff. The API already sends that order.
    const groups = useMemo(
        () => LEVELS.map(l => ({ ...l, items: rows.filter(e => e.level === l.value) })).filter(g => g.items.length),
        [rows],
    );

    const move = async (ext, delta) => {
        const all = branch.extensions;
        const same = all.filter(e => e.level === ext.level);
        const i = same.findIndex(e => e.id === ext.id);
        const j = i + delta;
        if (j < 0 || j >= same.length) return;
        const swapped = [...same];
        [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
        const next = LEVELS.flatMap(l => (l.value === ext.level ? swapped : all.filter(e => e.level === l.value)));
        setBranch(b => ({ ...b, extensions: next }));             // instant feedback
        try {
            const saved = await reorderExtensions(branch.public_id, next.map(e => e.id));
            setBranch(b => ({ ...b, extensions: saved }));
        } catch (err) {
            showToast(apiError(err, 'Could not save the new order'), 'error');
            load();
        }
    };

    const doDelete = async () => {
        const ext = confirmDelete;
        setConfirmDelete(null);
        try {
            await deleteExtension(branch.public_id, ext.id);
            showToast(`Removed ${ext.position}`, 'success');
            load();
        } catch (err) {
            showToast(apiError(err, 'Could not remove'), 'error');
        }
    };

    if (status === 'loading') {
        return <div className="information-page"><BackLink /><p className="dir-hint">Loading branch...</p></div>;
    }
    if (status !== 'ready') {
        return (
            <div className="information-page">
                <BackLink />
                <div className="dir-empty">
                    <p>{status === 'notfound' ? 'This branch does not exist.' : 'Could not load this branch.'}</p>
                </div>
            </div>
        );
    }

    const canEdit = branch.can_edit;
    const hasExtensions = branch.extensions.length > 0;

    return (
        <div className="information-page branch-page">
            <BackLink />

            <header className="branch-page-header">
                <span className="branch-card-icon lg"><Building2 size={22} /></span>
                <div className="branch-page-title">
                    <h1>{branch.name}</h1>
                    <div className="branch-detail-meta">
                        <span><MapPin size={13} /> {[branch.town, branch.region && `${branch.region} Region`].filter(Boolean).join(' · ')}</span>
                        {branch.main_phone && <span><Phone size={13} /> Main line {branch.main_phone}</span>}
                        {canEdit && <span className="branch-card-manage"><ShieldCheck size={12} /> You can edit</span>}
                    </div>
                </div>
            </header>

            <div className="branch-page-layout">
                <section className="branch-page-main">
                    <div className="branch-detail-toolbar">
                        <div className="dir-search small">
                            <Search size={14} />
                            <input value={query} onChange={e => setQuery(e.target.value)}
                                placeholder="Find a position or extension" aria-label="Find a position or extension" />
                        </div>
                        <div className="branch-detail-actions">
                            {canEdit && (
                                <>
                                    <Button size="sm" variant="black" icon={<Plus size={14} />} onClick={() => setForm({})}>Add</Button>
                                    <Button size="sm" variant="outline-black" icon={<Upload size={14} />} onClick={() => setShowImport(true)}>Upload file</Button>
                                </>
                            )}
                            {hasExtensions && (
                                <Button size="sm" variant="ghost" icon={<Download size={14} />} onClick={() => exportBranch(branch.public_id)}>Export</Button>
                            )}
                        </div>
                    </div>

                    {!hasExtensions ? (
                        <div className="dir-empty">
                            <p>No extensions have been added for this branch yet.</p>
                            <p className="dir-hint">
                                {canEdit
                                    ? "Upload the branch's extension list, or add positions one by one."
                                    : 'The branch admin or Service Centre officer can add them.'}
                            </p>
                        </div>
                    ) : (
                        <div className="dir-ext-table page">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Position</th>
                                        <th>Extension</th>
                                        {canEdit && <th aria-label="Actions" />}
                                    </tr>
                                </thead>
                                {groups.map(g => (
                                    <tbody key={g.value} className="ext-group">
                                        <tr className="ext-group-header">
                                            <th colSpan={canEdit ? 3 : 2} scope="rowgroup">{g.label}</th>
                                        </tr>
                                        {g.items.map((e, idx) => (
                                            <tr key={e.id}>
                                                <td>
                                                    <div className="ext-position">{e.position}</div>
                                                    {e.notes && <div className="ext-notes">{e.notes}</div>}
                                                </td>
                                                <td className="mono ext-number">{e.extension}</td>
                                                {canEdit && (
                                                    <td className="ext-row-actions">
                                                        {!query && (
                                                            <>
                                                                <button title="Move up" aria-label={`Move ${e.position} up`}
                                                                    disabled={idx === 0} onClick={() => move(e, -1)}><ChevronUp size={14} /></button>
                                                                <button title="Move down" aria-label={`Move ${e.position} down`}
                                                                    disabled={idx === g.items.length - 1} onClick={() => move(e, 1)}><ChevronDown size={14} /></button>
                                                            </>
                                                        )}
                                                        <button title="Amend" aria-label={`Amend ${e.position}`} onClick={() => setForm(e)}><Pencil size={14} /></button>
                                                        <button title="Remove" aria-label={`Remove ${e.position}`} className="danger" onClick={() => setConfirmDelete(e)}><Trash2 size={14} /></button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                ))}
                                <tbody>
                                    {rows.length === 0 && (
                                        <tr><td colSpan={3} className="dir-hint">No match for "{query}".</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <aside className="branch-page-side">
                    <div className="branch-side-card">
                        <h3><Users size={14} /> Branch officers</h3>
                        {branch.officers.length ? (
                            <ul>{branch.officers.map(o => <li key={o.user_id}>{o.name}<small>{o.position || o.email}</small></li>)}</ul>
                        ) : <p className="dir-hint">No officer assigned yet.</p>}
                        {branch.is_directory_admin && (
                            <Button size="sm" variant="ghost" onClick={() => setShowOfficers(true)}>Manage officers</Button>
                        )}
                    </div>
                    <div className="branch-side-card">
                        <h3>Recent uploads</h3>
                        {branch.recent_imports.length ? (
                            <ul>
                                {branch.recent_imports.map(i => (
                                    <li key={i.id}>
                                        {i.filename}
                                        <small>
                                            {i.uploaded_by_name || 'Unknown'} · {new Date(i.created_at).toLocaleDateString()} ·{' '}
                                            {i.created} new, {i.updated} changed{i.removed ? `, ${i.removed} removed` : ''}
                                        </small>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="dir-hint">No files uploaded yet.</p>}
                    </div>
                </aside>
            </div>

            {form && (
                <ExtensionFormModal branch={branch} extension={form.id ? form : null}
                    onClose={() => setForm(null)} onSaved={load} />
            )}
            {showImport && (
                <ImportExtensionsModal branch={branch} onClose={() => setShowImport(false)} onImported={load} />
            )}
            {showOfficers && (
                <OfficersModal branch={branch} onClose={() => setShowOfficers(false)} onSaved={load} />
            )}
            {confirmDelete && (
                <ConfirmModal
                    title="Remove extension?"
                    message={`${confirmDelete.position} (ext. ${confirmDelete.extension}) will be removed from ${branch.name}.`}
                    confirmLabel="Remove"
                    onConfirm={doDelete}
                    onCancel={() => setConfirmDelete(null)}
                />
            )}
        </div>
    );
};

export default BranchDetail;
